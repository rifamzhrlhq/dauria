<?php
// app/Http/Controllers/Mitra/MitraComplaintController.php
namespace App\Http\Controllers\Mitra;

use App\Enums\ComplaintCategory;
use App\Http\Requests\Mitra\StoreComplaintRequest;
use App\Models\MaterialRequest;
use App\Models\MitraComplaint;
use App\Models\TextileDelivery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MitraComplaintController extends BaseMitraController
{
    public function index(Request $request): Response
    {
        $mitra = $this->resolveMitra($request);

        $complaints = MitraComplaint::with(['materialRequest', 'delivery'])
            ->where('partner_id', $mitra->id)
            ->latest()
            ->paginate(8)
            ->through(fn (MitraComplaint $c) => [
                'id' => $c->id,
                'complaint_code' => $c->complaint_code,
                'category' => $c->category->value,
                'category_label' => $c->category->label(),
                'description' => $c->description,
                'evidence_url' => $c->evidence_path ? asset('storage/' . $c->evidence_path) : null,
                'status' => $c->status,
                'warehouse_response' => $c->warehouse_response,
                'request_code' => $c->materialRequest?->request_code,
                'delivery_code' => $c->delivery?->delivery_code,
                'created_at' => $c->created_at->format('d M Y H:i'),
            ]);

        return Inertia::render('Mitra/Complaints/Index', [
            'mitra' => $mitra,
            'complaints' => $complaints,
            'categories' => ComplaintCategory::options(),
            'requests' => MaterialRequest::where('partner_id', $mitra->id)->latest()->get(['id', 'request_code', 'material_needed']),
            'deliveries' => TextileDelivery::where('partner_id', $mitra->id)->latest()->get(['id', 'delivery_code', 'material_request_id']),
            'prefill' => [
                'delivery_id' => $request->query('delivery_id'),
                'category' => $request->query('category', 'quantity_mismatch'),
            ],
        ]);
    }

    public function store(StoreComplaintRequest $request): RedirectResponse
    {
        $mitra = $this->resolveMitra($request);
        $data = $request->validated();

        $evidencePath = null;
        if ($request->hasFile('evidence')) {
            $evidencePath = $request->file('evidence')->store('complaints', 'public');
        }

        $delivery = ! empty($data['textile_delivery_id'])
            ? TextileDelivery::find($data['textile_delivery_id'])
            : null;

        $complaint = MitraComplaint::create([
            'partner_id' => $mitra->id,
            'material_request_id' => $data['material_request_id'] ?? $delivery?->material_request_id,
            'textile_delivery_id' => $delivery?->id,
            'category' => $data['category'],
            'description' => $data['description'],
            'evidence_path' => $evidencePath,
            'status' => 'submitted',
        ]);

        return redirect()
            ->route('mitra.complaints.index')
            ->with('success', "Pengaduan berhasil dikirim dengan nomor tiket {$complaint->complaint_code}.");
    }
}
