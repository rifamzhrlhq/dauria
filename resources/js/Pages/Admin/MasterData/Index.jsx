import { useEffect, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import StatusBadge from '@/Components/Dauria/StatusBadge';

export default function MasterDataIndex({ categories = [], parameters = [] }) {
    const [editingCategory, setEditingCategory] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(false);

    const getCategoryPointsPerKg = (cat) => {
        if (cat.points_per_kg !== undefined && cat.points_per_kg !== null) {
            return Number(cat.points_per_kg);
        }
        if (cat.base_points_per_kg !== undefined && cat.base_points_per_kg !== null) {
            return Number(cat.base_points_per_kg);
        }
        if (cat.point_multiplier !== undefined && cat.point_multiplier !== null) {
            // Jika disimpan sebagai rasio (misal 1.5 -> 1500 pts/kg), kalikan 1000; jika sudah ratusan/ribuan, pakai langsung
            const val = Number(cat.point_multiplier);
            return val <= 20 ? Math.round(val * 1000) : Math.round(val);
        }
        if (cat.points_per_gram !== undefined && cat.points_per_gram !== null) {
            return Math.round(Number(cat.points_per_gram) * 1000);
        }
        return 0;
    };

    const createForm = useForm({
        name: '',
        description: '',
        points_per_kg: 1000,
        point_multiplier: 1,
        is_active: true,
    });

    const editForm = useForm({
        name: '',
        description: '',
        points_per_kg: 0,
        point_multiplier: 1,
        is_active: true,
    });

    const paramForm = useForm({
        parameters: parameters.map((p) => ({
            id: p.id,
            key: p.key,
            label: p.label,
            value: p.value,
            description: p.description,
        })),
    });

    useEffect(() => {
        paramForm.setData(
            'parameters',
            parameters.map((p) => ({
                id: p.id,
                key: p.key,
                label: p.label,
                value: p.value,
                description: p.description,
            }))
        );
    }, [parameters]);

    const handleCreateCategory = (e) => {
        e.preventDefault();
        createForm.post('/admin/categories', {
            preserveScroll: true,
            onSuccess: () => {
                createForm.reset();
                setShowCreateForm(false);
            },
            onError: (err) => console.error('Error tambah kategori:', err),
        });
    };

    const startEdit = (cat) => {
        editForm.clearErrors();
        const pts = getCategoryPointsPerKg(cat);
        setEditingCategory(cat.id);
        editForm.setData({
            name: cat.name ?? '',
            description: cat.description ?? '',
            points_per_kg: pts,
            point_multiplier: cat.point_multiplier ?? Number((pts / 1000).toFixed(3)),
            is_active: Boolean(cat.is_active),
        });
    };

    const handleUpdateCategory = (e, catId) => {
        e.preventDefault();
        editForm.put(`/admin/categories/${catId}`, {
            preserveScroll: true,
            onSuccess: () => setEditingCategory(null),
            onError: (err) => console.error('Error ubah kategori:', err),
        });
    };

    const handleParamChange = (index, newValue) => {
        const updated = [...paramForm.data.parameters];
        updated[index].value = newValue;
        paramForm.setData('parameters', updated);
    };

    const handleSaveParameters = (e) => {
        e.preventDefault();
        paramForm.put('/admin/parameters', {
            preserveScroll: true,
            onError: (err) => console.error('Error simpan parameter:', err),
        });
    };

    return (
        <AdminLayout
            title="Master Data & Parameter Sistem"
            subtitle="Atur kategori jenis tekstil, nilai poin per kilogram, dan aturan operasional global."
        >
            <Head title="Master Data - Dauria Admin" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] lg:col-span-7">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                        <div>
                            <h2 className="text-sm font-bold text-dauria-pine">Kategori Tekstil</h2>
                            <p className="mt-0.5 text-xs text-dauria-sage">
                                Klasifikasi bahan tekstil & konversi poin per kg
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                createForm.clearErrors();
                                setShowCreateForm(!showCreateForm);
                            }}
                            className="rounded-xl bg-dauria-pine px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#22392B]"
                        >
                            {showCreateForm ? 'Tutup Form' : '+ Tambah Kategori'}
                        </button>
                    </div>

                    {/* Form Tambah Kategori */}
                    {showCreateForm && (
                        <form
                            onSubmit={handleCreateCategory}
                            className="mt-4 space-y-3 rounded-xl border border-dauria-sage/25 bg-dauria-cream/40 p-4"
                        >
                            {Object.keys(createForm.errors).length > 0 && (
                                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                                    {Object.values(createForm.errors).map((err, i) => (
                                        <p key={i}>• {err}</p>
                                    ))}
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Nama Kategori</label>
                                    <input
                                        type="text"
                                        value={createForm.data.name}
                                        onChange={(e) => createForm.setData('name', e.target.value)}
                                        placeholder="Contoh: Katun & Linen"
                                        className="mt-1 w-full rounded-xl border-gray-200 bg-white text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Poin per Kg</label>
                                    <input
                                        type="number"
                                        value={createForm.data.points_per_kg}
                                        onChange={(e) => {
                                            const pts = Number(e.target.value || 0);
                                            createForm.setData({
                                                ...createForm.data,
                                                points_per_kg: e.target.value,
                                                point_multiplier: Number((pts / 1000).toFixed(3)),
                                            });
                                        }}
                                        className="mt-1 w-full rounded-xl border-gray-200 bg-white text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700">Deskripsi Singkat</label>
                                <input
                                    type="text"
                                    value={createForm.data.description}
                                    onChange={(e) => createForm.setData('description', e.target.value)}
                                    placeholder="Keterangan jenis pakaian/kain yang termasuk kategori ini"
                                    className="mt-1 w-full rounded-xl border-gray-200 bg-white text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                />
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={createForm.processing}
                                    className="rounded-xl bg-dauria-pine px-4 py-2 text-xs font-semibold text-white hover:bg-[#22392B] disabled:opacity-50"
                                >
                                    {createForm.processing ? 'Menyimpan...' : 'Simpan Kategori'}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Daftar Kategori */}
                    <div className="mt-4 divide-y divide-gray-100">
                        {categories.map((cat) => (
                            <div key={cat.id} className="py-4 first:pt-2 last:pb-0">
                                {editingCategory === cat.id ? (
                                    <form
                                        onSubmit={(e) => handleUpdateCategory(e, cat.id)}
                                        className="space-y-3 rounded-xl border border-gray-200 bg-dauria-cream/30 p-3.5"
                                    >
                                        {Object.keys(editForm.errors).length > 0 && (
                                            <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
                                                {Object.values(editForm.errors).map((err, i) => (
                                                    <p key={i}>• {err}</p>
                                                ))}
                                            </div>
                                        )}

                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            <input
                                                type="text"
                                                value={editForm.data.name}
                                                onChange={(e) => editForm.setData('name', e.target.value)}
                                                className="rounded-xl border-gray-200 bg-white text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                            />
                                            <input
                                                type="number"
                                                value={editForm.data.points_per_kg}
                                                onChange={(e) => {
                                                    const pts = Number(e.target.value || 0);
                                                    editForm.setData({
                                                        ...editForm.data,
                                                        points_per_kg: e.target.value,
                                                        point_multiplier: Number((pts / 1000).toFixed(3)),
                                                    });
                                                }}
                                                className="rounded-xl border-gray-200 bg-white text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                            />
                                        </div>
                                        <input
                                            type="text"
                                            value={editForm.data.description}
                                            onChange={(e) => editForm.setData('description', e.target.value)}
                                            className="w-full rounded-xl border-gray-200 bg-white text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                        />
                                        <div className="flex items-center justify-between">
                                            <label className="flex items-center gap-2 text-xs text-gray-600">
                                                <input
                                                    type="checkbox"
                                                    checked={editForm.data.is_active}
                                                    onChange={(e) => editForm.setData('is_active', e.target.checked)}
                                                    className="rounded border-gray-300 text-dauria-pine focus:ring-dauria-pine"
                                                />
                                                Kategori Aktif
                                            </label>
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingCategory(null)}
                                                    className="rounded-lg border border-gray-200 bg-white px-3 py-1 text-xs text-gray-600"
                                                >
                                                    Batal
                                                </button>
                                                <button
                                                    type="submit"
                                                    disabled={editForm.processing}
                                                    className="rounded-lg bg-dauria-pine px-3 py-1 text-xs font-semibold text-white disabled:opacity-50"
                                                >
                                                    {editForm.processing ? 'Menyimpan...' : 'Simpan'}
                                                </button>
                                            </div>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2.5">
                                                <h3 className="text-sm font-semibold text-gray-800">{cat.name}</h3>
                                                <StatusBadge
                                                    status={cat.is_active ? 'active' : 'suspended'}
                                                    label={cat.is_active ? 'Aktif' : 'Nonaktif'}
                                                />
                                            </div>
                                            <p className="mt-1 text-xs text-gray-500">
                                                {cat.description || 'Tidak ada keterangan tambahan.'}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-3">
                                            <span className="rounded-lg bg-dauria-blush/40 px-2.5 py-1 text-xs font-bold text-dauria-pine">
                                                {getCategoryPointsPerKg(cat).toLocaleString('id-ID')} pts/kg
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => startEdit(cat)}
                                                className="text-xs font-semibold text-dauria-sage hover:text-dauria-pine"
                                            >
                                                Ubah
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>

                <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] lg:col-span-5">
                    <div className="border-b border-gray-100 pb-4">
                        <h2 className="text-sm font-bold text-dauria-pine">Parameter Sistem Global</h2>
                        <p className="mt-0.5 text-xs text-dauria-sage">
                            Konfigurasi aturan bisnis yang berlaku di seluruh aplikasi
                        </p>
                    </div>

                    <form onSubmit={handleSaveParameters} className="mt-5 space-y-4">
                        {Object.keys(paramForm.errors).length > 0 && (
                            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                                {Object.values(paramForm.errors).map((err, i) => (
                                    <p key={i}>• {err}</p>
                                ))}
                            </div>
                        )}

                        {paramForm.data.parameters.map((param, index) => (
                            <div key={param.id} className="rounded-xl border border-gray-100 bg-dauria-cream/30 p-3.5">
                                <label className="block text-xs font-bold text-dauria-pine">
                                    {param.label || param.key}
                                </label>
                                {param.description && (
                                    <p className="mt-0.5 text-[11px] text-gray-500">{param.description}</p>
                                )}
                                <input
                                    type="text"
                                    value={param.value}
                                    onChange={(e) => handleParamChange(index, e.target.value)}
                                    className="mt-2 w-full rounded-xl border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 focus:border-dauria-pine focus:ring-dauria-pine"
                                />
                            </div>
                        ))}

                        {paramForm.data.parameters.length > 0 ? (
                            <button
                                type="submit"
                                disabled={paramForm.processing}
                                className="w-full rounded-xl bg-dauria-pine px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#22392B] disabled:opacity-50"
                            >
                                {paramForm.processing ? 'Menyimpan Konfigurasi...' : 'Simpan Semua Parameter'}
                            </button>
                        ) : (
                            <p className="py-6 text-center text-xs text-dauria-sage">
                                Belum ada parameter sistem yang terdaftar.
                            </p>
                        )}
                    </form>
                </section>
            </div>
        </AdminLayout>
    );
}