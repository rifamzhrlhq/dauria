import React, { useState } from 'react';
import GudangLayout from '@/Layouts/GudangLayout';
import { useForm } from '@inertiajs/react';

export default function PengelolaanStok({ stokTekstil = [] }) {
    const [editingStok, setEditingStok] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');

    const editForm = useForm({
        material: '',
        grade: 'Grade A',
        allocation_type: 'reuse',
        available_quantity: 0,
        available_weight_kg: 0,
        rack_location: '',
        availability_status: 'available',
        description: '',
    });

    const handleOpenEdit = (item) => {
        setEditingStok(item);
        editForm.clearErrors();
        editForm.setData({
            material: item.material || item.tipe_tekstil || '',
            grade: item.grade || item.grade_kualitas || 'Grade A',
            allocation_type: item.allocation_type || item.peruntukan || 'reuse',
            available_quantity: item.available_quantity ?? item.jumlah_item ?? 0,
            available_weight_kg: item.available_weight_kg ?? item.berat_bersih ?? 0,
            rack_location: item.rack_location || item.lokasi_rak_gudang || '',
            availability_status: item.availability_status || item.status_stok || 'available',
            description: item.description || item.keterangan || '',
        });
    };

    const handleEditSubmit = (e) => {
        e.preventDefault();
        if (!editingStok) return;

        editForm.put(`/gudang/stok/${editingStok.id}`, {
            onSuccess: () => {
                setEditingStok(null);
                editForm.reset();
            },
        });
    };

    const handleDeleteSubmit = (id) => {
        editForm.delete(`/gudang/stok/${id}`, {
            onSuccess: () => {
                setDeletingId(null);
            },
        });
    };

    const filteredStok = stokTekstil.filter((item) => {
        const kode = (item.textile_code || item.kode_batch || '').toLowerCase();
        const kategori = (item.kategori_material || item.material || '').toLowerCase();
        const rak = (item.rack_location || item.lokasi_rak_gudang || '').toLowerCase();
        const query = searchTerm.toLowerCase();

        const matchesSearch =
            kode.includes(query) || kategori.includes(query) || rak.includes(query);
        const matchesCategory =
            filterCategory === 'all' || (item.kategori_material || item.material) === filterCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <GudangLayout activeTab="stok">
            {/* Header Section */}
            <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                        Pengelolaan Stok Inventaris Gudang
                    </h1>
                </div>
            </div>

            {/* Main Inventory Table */}
            <div className="bg-white rounded-2xl border border-[#E5DFD3] shadow-sm overflow-hidden">
                <div className="p-4 bg-[#FAF7F2] border-b border-[#E5DFD3] flex items-center justify-between">
                    <h2 className="font-bold text-sm text-[#1c4532]">
                        Daftar Stok Inventaris Tekstil Teruji
                    </h2>
                    <span className="text-xs text-slate-500">
                        Menampilkan {filteredStok.length} data
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-600">
                        <thead className="bg-[#FAF7F2] border-b border-[#E5DFD3] text-[11px] uppercase font-bold text-slate-500">
                            <tr>
                                <th className="p-3.5">Kode Batch</th>
                                <th className="p-3.5">Kategori & Peruntukan</th>
                                <th className="p-3.5">Grade</th>
                                <th className="p-3.5">Berat / Item</th>
                                <th className="p-3.5">Lokasi Rak</th>
                                <th className="p-3.5">Status Stok</th>
                                <th className="p-3.5">Aksi Staf Gudang</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredStok.length > 0 ? (
                                filteredStok.map((item) => {
                                    const kode = item.textile_code || item.kode_batch || '-';
                                    const kategori = item.kategori_material || item.category?.name || '-';
                                    const material = item.material || item.tipe_tekstil || 'Campuran';
                                    const peruntukan = item.allocation_type || item.peruntukan || '-';
                                    const grade = item.grade || item.grade_kualitas || '-';
                                    const berat = item.available_weight_kg ?? item.berat_bersih ?? 0;
                                    const qty = item.available_quantity ?? item.jumlah_item ?? 0;
                                    const rak = item.rack_location || item.lokasi_rak_gudang || 'Belum Ditentukan';
                                    const status = (item.availability_status || item.status_stok || 'available').toLowerCase();

                                    return (
                                        <tr key={item.id} className="hover:bg-[#FAF7F2]/60 transition">
                                            <td className="p-3.5 font-bold text-[#1c4532]">{kode}</td>
                                            <td className="p-3.5">
                                                <div className="font-semibold text-slate-800">
                                                    {kategori} ({material})
                                                </div>
                                                <div className="text-[10px] text-slate-400 capitalize">
                                                    Peruntukan: {peruntukan}
                                                </div>
                                            </td>
                                            <td className="p-3.5 font-medium">{grade}</td>
                                            <td className="p-3.5">
                                                <span className="font-bold text-slate-800">{berat} kg</span>
                                                <span className="text-[10px] text-slate-400 block">
                                                    {qty} pcs
                                                </span>
                                            </td>
                                            <td className="p-3.5 font-semibold text-slate-700">
                                                <span className="bg-slate-100 px-2 py-1 rounded-md text-slate-700 border border-slate-200">
                                                    {rak}
                                                </span>
                                            </td>
                                            <td className="p-3.5">
                                                <span
                                                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                                                        status === 'available' || status === 'tersedia'
                                                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                                            : status === 'allocated' || status === 'dialokasikan'
                                                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                                                    }`}
                                                >
                                                    {status}
                                                </span>
                                            </td>
                                            <td className="p-3.5 space-x-1.5">
                                                <button
                                                    onClick={() => handleOpenEdit(item)}
                                                    className="bg-[#1c4532] hover:bg-[#153627] text-white text-[11px] px-2.5 py-1.5 rounded-lg font-semibold transition shadow-sm"
                                                >
                                                    Edit Stok
                                                </button>
                                                <button
                                                    onClick={() => setDeletingId(item.id)}
                                                    className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] px-2 py-1.5 rounded-lg font-semibold transition"
                                                >
                                                    Hapus
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="7" className="p-8 text-center text-slate-400">
                                        Tidak ada data stok inventaris yang cocok.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Edit Stok */}
            {editingStok && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 border border-[#E5DFD3]">
                        <div className="flex justify-between items-center border-b pb-3 mb-4">
                            <h3 className="font-bold text-base text-[#1c4532]">
                                Edit Stok Batch: {editingStok.textile_code || editingStok.kode_batch}
                            </h3>
                            <button
                                onClick={() => setEditingStok(null)}
                                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
                            {Object.keys(editForm.errors).length > 0 && (
                                <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-lg text-xs">
                                    <p className="font-bold mb-1">Gagal menyimpan:</p>
                                    <ul className="list-disc pl-4 space-y-0.5">
                                        {Object.entries(editForm.errors).map(([field, message]) => (
                                            <li key={field}>{message}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">
                                        Tipe Tekstil / Material
                                    </label>
                                    <input
                                        type="text"
                                        value={editForm.data.material}
                                        onChange={(e) => editForm.setData('material', e.target.value)}
                                        className="w-full border-slate-300 rounded-lg p-2"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">
                                        Peruntukan
                                    </label>
                                    <select
                                        value={editForm.data.allocation_type}
                                        onChange={(e) =>
                                            editForm.setData('allocation_type', e.target.value)
                                        }
                                        className="w-full border-slate-300 rounded-lg p-2"
                                    >
                                        <option value="reuse">Reuse</option>
                                        <option value="recycle">Recycle</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">
                                        Grade Kualitas
                                    </label>
                                    <select
                                        value={editForm.data.grade}
                                        onChange={(e) => editForm.setData('grade', e.target.value)}
                                        className="w-full border-slate-300 rounded-lg p-2"
                                    >
                                        <option value="Grade A">Grade A</option>
                                        <option value="Grade B">Grade B</option>
                                        <option value="Grade C">Grade C</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">
                                        Berat Bersih (kg)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={editForm.data.available_weight_kg}
                                        onChange={(e) =>
                                            editForm.setData('available_weight_kg', e.target.value)
                                        }
                                        className="w-full border-slate-300 rounded-lg p-2"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">
                                        Jumlah Item (pcs)
                                    </label>
                                    <input
                                        type="number"
                                        value={editForm.data.available_quantity}
                                        onChange={(e) =>
                                            editForm.setData('available_quantity', e.target.value)
                                        }
                                        className="w-full border-slate-300 rounded-lg p-2"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">
                                        Lokasi Rak Gudang
                                    </label>
                                    <input
                                        type="text"
                                        value={editForm.data.rack_location}
                                        onChange={(e) =>
                                            editForm.setData('rack_location', e.target.value)
                                        }
                                        className="w-full border-slate-300 rounded-lg p-2"
                                        placeholder="Contoh: Rak A-01"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">
                                    Status Stok
                                </label>
                                <select
                                    value={editForm.data.availability_status}
                                    onChange={(e) =>
                                        editForm.setData('availability_status', e.target.value)
                                    }
                                    className="w-full border-slate-300 rounded-lg p-2"
                                >
                                    <option value="available">Available (Tersedia)</option>
                                    <option value="limited">Limited (Terbatas)</option>
                                    <option value="out_of_stock">Out of Stock (Habis)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">
                                    Keterangan Tambahan
                                </label>
                                <textarea
                                    value={editForm.data.description}
                                    onChange={(e) =>
                                        editForm.setData('description', e.target.value)
                                    }
                                    className="w-full border-slate-300 rounded-lg p-2"
                                    rows="2"
                                ></textarea>
                            </div>

                            <div className="flex justify-end space-x-2 pt-2 border-t">
                                <button
                                    type="button"
                                    onClick={() => setEditingStok(null)}
                                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="px-4 py-2 bg-[#1c4532] text-white rounded-lg font-semibold hover:bg-[#153627]"
                                >
                                    Simpan Perubahan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Konfirmasi Hapus */}
            {deletingId && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-5 border border-[#E5DFD3] text-xs">
                        <h3 className="font-bold text-sm text-slate-800 mb-2">
                            Konfirmasi Hapus Data Stok
                        </h3>
                        <p className="text-slate-600 mb-4">
                            Apakah Anda yakin ingin menghapus data batch stok ini dari inventaris gudang?
                        </p>
                        <div className="flex justify-end space-x-2">
                            <button
                                onClick={() => setDeletingId(null)}
                                className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg font-semibold"
                            >
                                Batal
                            </button>
                            <button
                                onClick={() => handleDeleteSubmit(deletingId)}
                                className="px-3 py-1.5 bg-rose-600 text-white rounded-lg font-semibold hover:bg-rose-700"
                            >
                                Ya, Hapus Data
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </GudangLayout>
    );
}