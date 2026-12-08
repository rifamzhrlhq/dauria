<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BugSeverity;
use App\Enums\BugStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateBugReportRequest;
use App\Models\BugReport;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BugReportController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->only(['severity', 'status']);

        $bugReports = BugReport::with('reporter:id,name,email,role')
            ->filter($filters)
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/BugReports/Index', [
            'bugReports' => $bugReports,
            'filters' => [
                'severity' => $filters['severity'] ?? 'all',
                'status' => $filters['status'] ?? 'all',
            ],
            'severityOptions' => BugSeverity::options(),
            'statusOptions' => BugStatus::options(),
        ]);
    }

    public function update(Request $request, BugReport $bugReport)
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:open,in_progress,resolved,closed'],
            'severity' => ['sometimes', 'string', 'in:low,medium,high,critical'],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        if (in_array($validated['status'], ['resolved', 'closed']) && is_null($bugReport->resolved_at)) {
            $validated['resolved_at'] = now();
        }

        $bugReport->update($validated);

        return redirect()->back()->with('success', "Tiket {$bugReport->ticket_code} berhasil diperbarui.");
    }
}