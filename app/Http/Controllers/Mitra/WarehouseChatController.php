<?php
// app/Http/Controllers/Mitra/WarehouseChatController.php
namespace App\Http\Controllers\Mitra;

use App\Models\MaterialRequest;
use App\Models\WarehouseMessage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WarehouseChatController extends BaseMitraController
{
    public function index(Request $request): Response
    {
        $mitra = $this->resolveMitra($request);

        WarehouseMessage::where('partner_id', $mitra->id)
            ->where('sender_role', 'warehouse')
            ->where('is_read', false)
            ->update(['is_read' => true]);

        $messages = WarehouseMessage::with('materialRequest')
            ->where('partner_id', $mitra->id)
            ->orderBy('created_at')
            ->get()
            ->map(fn (WarehouseMessage $msg) => [
                'id' => $msg->id,
                'sender_role' => $msg->sender_role,
                'sender_name' => $msg->sender_name,
                'message' => $msg->message,
                'request_code' => $msg->materialRequest?->request_code,
                'time' => $msg->created_at->format('d M, H:i'),
            ]);

        return Inertia::render('Mitra/Chat/Index', [
            'mitra' => $mitra,
            'messages' => $messages,
            'requests' => MaterialRequest::where('partner_id', $mitra->id)
                ->latest()
                ->get(['id', 'request_code', 'material_needed']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $mitra = $this->resolveMitra($request);

        $validated = $request->validate([
            'message' => ['required', 'string', 'max:2000'],
            'material_request_id' => ['nullable', 'exists:material_requests,id'],
        ]);

        WarehouseMessage::create([
            'partner_id' => $mitra->id,
            'material_request_id' => $validated['material_request_id'] ?? null,
            'sender_role' => 'partner',
            'sender_name' => $mitra->name,
            'message' => $validated['message'],
            'is_read' => false,
        ]);

        return back();
    }
}
