<?php

namespace App\Http\Controllers\Mitra;

use App\Models\TextileCategory;
use App\Models\WarehouseTextile;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TextileCatalogController extends BaseMitraController
{
    public function index(Request $request): Response
    {
        $mitra = $this->resolveMitra($request);
        $filters = $request->only(['search', 'type', 'status']);

        $textiles = WarehouseTextile::with('category')
            ->filter($filters)
            ->orderByRaw("CASE availability_status WHEN 'available' THEN 1 WHEN 'limited' THEN 2 WHEN 'out_of_stock' THEN 3 ELSE 4 END")
            ->paginate(9)
            ->withQueryString();

        return Inertia::render('Mitra/Catalog/Index', [
            'mitra' => $mitra,
            'textiles' => $textiles,
            'categories' => TextileCategory::where('is_active', true)->get(),
            'filters' => $filters,
        ]);
    }

    public function show(Request $request, WarehouseTextile $textile): Response
    {
        $mitra = $this->resolveMitra($request);
        $textile->load('category');

        return Inertia::render('Mitra/Catalog/Show', [
            'mitra' => $mitra,
            'textile' => $textile,
            'isAvailable' => $textile->isAvailable(),
        ]);
    }
}
