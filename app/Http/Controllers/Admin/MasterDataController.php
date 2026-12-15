<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTextileCategoryRequest;
use App\Http\Requests\Admin\UpdateSystemParametersRequest;
use App\Http\Requests\Admin\UpdateTextileCategoryRequest;
use App\Models\SystemParameter;
use App\Models\TextileCategory;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class MasterDataController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/MasterData/Index', [
            'categories' => TextileCategory::orderBy('name')->get(),
            'parameters' => SystemParameter::orderBy('id')->get(),
        ]);
    }

    public function store(StoreTextileCategoryRequest $request, TextileCategory $category): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', 'unique:textile_categories,name'],
            'description' => ['nullable', 'string', 'max:500'],
            'points_per_kg' => ['nullable', 'numeric', 'min:0'],
            'point_multiplier' => ['nullable', 'numeric', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        $pointsPerGram = isset($validated['points_per_kg'])
            ? (float) $validated['points_per_kg'] / 1000
            : (float) ($validated['point_multiplier'] ?? 0);

        TextileCategory::create([
            'code' => strtoupper(substr(preg_replace('/[^A-Za-z]/', '', $validated['name']), 0, 3)) . '-' . rand(10, 99),
            'name' => $validated['name'],
            'slug' => \Illuminate\Support\Str::slug($validated['name']),
            'material_type' => 'recyclable',
            'points_per_gram' => $pointsPerGram,
            'description' => $validated['description'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return redirect()->back()->with('success', "Kategori {$category->name} baru berhasil ditambahkan.");
    }

    public function update(UpdateTextileCategoryRequest $request, TextileCategory $category): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', \Illuminate\Validation\Rule::unique('textile_categories', 'name')->ignore($category->id)],
            'description' => ['nullable', 'string', 'max:500'],
            'points_per_kg' => ['nullable', 'numeric', 'min:0'],
            'point_multiplier' => ['nullable', 'numeric', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        $pointsPerGram = isset($validated['points_per_kg'])
            ? (float) $validated['points_per_kg'] / 1000
            : (float) ($validated['point_multiplier'] ?? $category->points_per_gram);

        $category->update([
            'name' => $validated['name'],
            'slug' => \Illuminate\Support\Str::slug($validated['name']),
            'points_per_gram' => $pointsPerGram,
            'description' => $validated['description'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return redirect()->back()->with('success', "Kategori {$category->name} berhasil diperbarui.");
    }

    public function updateParameters(UpdateSystemParametersRequest $request): RedirectResponse
    {
        SystemParameter::updateBatch($request->validated('parameters'));

        return redirect()->back()->with('success', 'Konfigurasi parameter sistem berhasil disimpan.');
    }
}