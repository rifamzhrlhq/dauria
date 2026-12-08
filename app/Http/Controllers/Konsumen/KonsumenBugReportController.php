<?php

namespace App\Http\Controllers\Konsumen;

use App\Enums\BugSeverity;
use App\Enums\BugStatus;
use App\Http\Requests\Konsumen\StoreBugReportRequest;
use App\Models\BugReport;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class KonsumenBugReportController extends BaseKonsumenController
{
    public function index(Request $request): Response
    {
        $consumer = $this->resolveConsumer($request);

        $reports = BugReport::where('reporter_id', $consumer->id)
            ->latest()
            ->paginate(10);

        return Inertia::render('Konsumen/Support/Index', [
            'reports' => $reports,
            'severityOptions' => BugSeverity::options(),
        ]);
    }

    public function store(StoreBugReportRequest $request): RedirectResponse
    {
        $consumer = $this->resolveConsumer($request);

        $ticketCode = 'TKT-' . now()->format('Ymd') . '-' . strtoupper(Str::random(4));

        BugReport::create([
            'ticket_code' => $ticketCode,
            'reporter_id' => $consumer->id,
            'title' => $request->validated('title'),
            'description' => $request->validated('description'),
            'severity' => $request->validated('severity'),
            'status' => BugStatus::OPEN,
        ]);

        return redirect()->back()->with('success', "Laporan kendala berhasil dikirim dengan nomor tiket {$ticketCode}.");
    }
}