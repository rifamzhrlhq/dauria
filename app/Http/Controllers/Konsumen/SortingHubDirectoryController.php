<?php

namespace App\Http\Controllers\Konsumen;

use App\Models\SortingHub;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SortingHubDirectoryController extends BaseKonsumenController
{
    public function index(Request $request): Response
    {
        $filters = $request->only(['city', 'search']);

        $hubs = SortingHub::active()
            ->filter($filters)
            ->orderBy('city')
            ->orderBy('name')
            ->get();

        $cities = SortingHub::active()
            ->distinct()
            ->orderBy('city')
            ->pluck('city');

        return Inertia::render('Konsumen/Hubs/Index', [
            'hubs' => $hubs,
            'cities' => $cities,
            'filters' => [
                'city' => $filters['city'] ?? 'all',
                'search' => $filters['search'] ?? '',
            ],
        ]);
    }
}