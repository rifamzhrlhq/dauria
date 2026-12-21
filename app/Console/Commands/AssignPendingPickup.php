<?php

namespace App\Console\Commands;

use App\Enums\DeliveryMethod;
use App\Enums\SubmissionStatus;
use App\Models\TextileSubmission;
use App\Services\PickupAssignmentService;
use Illuminate\Console\Command;

class AssignPendingPickups extends Command
{
    protected $signature = 'pickup:assign-pending';
    protected $description = 'Tugaskan kurir untuk pengajuan pickup yang belum punya kurir';

    public function handle(PickupAssignmentService $service): int
    {
        $assigned = 0;

        TextileSubmission::where('status', SubmissionStatus::PENDING)
            ->where('delivery_method', DeliveryMethod::PICKUP)
            ->orderBy('id')
            ->each(function ($submission) use ($service, &$assigned) {
                if ($service->assign($submission)) {
                    $assigned++;
                }
            });

        $this->info("{$assigned} pengajuan ditugaskan.");

        return self::SUCCESS;
    }
}