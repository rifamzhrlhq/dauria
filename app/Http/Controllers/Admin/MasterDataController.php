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

    public function store(StoreTextileCategoryRequest $request): RedirectResponse
    {
        TextileCategory::create([
            ...$request->validated(),
            'is_active' => $request->boolean('is_active', true),
        ]);

        return redirect()->back()->with('success', 'Kategori tekstil baru berhasil ditambahkan.');
    }

    public function update(UpdateTextileCategoryRequest $request, TextileCategory $category): RedirectResponse
    {
        $category->update($request->validated());

        return redirect()->back()->with('success', "Kategori {$category->name} berhasil diperbarui.");
    }

    public function updateParameters(UpdateSystemParametersRequest $request): RedirectResponse
    {
        SystemParameter::updateBatch($request->validated('parameters'));

        return redirect()->back()->with('success', 'Konfigurasi parameter sistem berhasil disimpan.');
    }
}