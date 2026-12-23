import React, { useState } from 'react';
import GudangLayout from '@/Layouts/GudangLayout';
import { useForm } from '@inertiajs/react';

export default function PengelolaanStok({ stokTekstil = [] }) {
    const [editingStok, setEditingStok] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');

    const editForm = useForm({
        kategori_material: '',
        tipe_tekstil: '',
        grade_kualitas: '',
        berat_bersih: '',
        lokasi_rak_gudang: '',
        status_stok: 'tersedia',
        keterangan: '',
    });

    const handleOpenEdit = (item) => {
        setEditingStok(item);
        editForm.setData({
            kategori_material: item.kategori_material,
            tipe_tekstil: item.tipe_tekstil || '',
            grade_kualitas: item.grade_kualitas || 'Grade A',
            berat_bersih: item.berat_bersih || 0,
            lokasi_rak_gudang: item.lokasi_rak_gudang || '',
            status_stok: item.status_stok || 'tersedia',
            keterangan: item.keterangan || '',
        });
    };

    const handleEditSubmit = (e) => {
        e.preventDefault();
        editForm.post(`/gudang/stok/update/${editingStok.id}`, {
            onSuccess: () => {
                setEditingStok(null);
                editForm.reset();
            }
        });
    };

    const handleDeleteSubmit = (id) => {
        editForm.delete(`/gudang/stok/delete/${id}`, {
            onSuccess: () => {
                setDeletingId(null);
            }
        });
    };

    const filteredStok = stokTekstil.filter((item) => {
        const matchesSearch = item.kode_batch.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              item.kategori_material.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              (item.lokasi_rak_gudang && item.lokasi_rak_gudang.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesCategory = filterCategory === 'all' || item.kategori_material === filterCategory;
        return matchesSearch && matchesCategory;
    });

    const totalBerat = stokTekstil.reduce((acc, curr) => acc + (parseFloat(curr.berat_bersih) || 0), 0);
    const totalTersedia = stokTekstil.filter(i => i.status_stok === 'tersedia').length;

    return (
        <GudangLayout activeTab="stok">
            {/* Header Section */}
            <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Pengelolaan Stok Inventaris Gudang</h1>
                    
                </div>
            </div>

            {/* Summary Statistics Cards */}
            {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-2xl border border-[#E5DFD3] p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-400">Total Batch Stok</div>
                    <div className="text-2xl font-extrabold text-[#1c4532] mt-1">{stokTekstil.length} Batch</div>
                    <div className="text-[11px] text-slate-500 mt-1">Persediaan terdaftar di storage hub</div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E5DFD3] p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-400">Total Berat Bersih</div>
                    <div className="text-2xl font-extrabold text-[#1c4532] mt-1">{totalBerat.toFixed(2)} kg</div>
                    <div className="text-[11px] text-slate-500 mt-1">Akumulasi material teruji</div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E5DFD3] p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-400">Stok Siap Alokasi</div>
                    <div className="text-2xl font-extrabold text-emerald-600 mt-1">{totalTersedia} Batch</div>
                    <div className="text-[11px] text-slate-500 mt-1">Status tersedia untuk mitra</div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E5DFD3] p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-400">Lokasi Rak Terisi</div>
                    <div className="text-2xl font-extrabold text-amber-600 mt-1">4 Area Rak</div>
                    <div className="text-[11px] text-slate-500 mt-1">Rak A-01, B-03, C-02, D-01</div>
                </div>
            </div> */}

            {/* Filter and Controls */}
            {/* <div className="bg-white rounded-2xl border border-[#E5DFD3] p-4 shadow-sm mb-6 flex flex-col md:flex-row gap-3 justify-between items-center">
                <div className="w-full md:w-72">
                    <input
                        type="text"
                        placeholder="Cari kode batch, material, rak..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-[#FAF7F2] border border-[#E5DFD3] rounded-xl text-xs p-2.5 focus:outline-none focus:border-[#1c4532]"
                    />
                </div>

                <div className="flex items-center space-x-3 w-full md:w-auto">
                    <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="bg-[#FAF7F2] border border-[#E5DFD3] rounded-xl text-xs p-2.5 font-semibold text-slate-700"
                    >
                        <option value="all">Semua Material</option>
                        <option value="Katun">Katun</option>
                        <option value="Denim">Denim</option>
                        <option value="Polyester">Polyester</option>
                    </select>
                </div>
            </div> */}

            {/* Main Inventory Table */}
            <div className="bg-white rounded-2xl border border-[#E5DFD3] shadow-sm overflow-hidden">
                <div className="p-4 bg-[#FAF7F2] border-b border-[#E5DFD3] flex items-center justify-between">
                    <h2 className="font-bold text-sm text-[#1c4532]">Daftar Stok Inventaris Tekstil Teruji</h2>
                    <span className="text-xs text-slate-500">Menampilkan {filteredStok.length} data</span>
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
                                filteredStok.map((item) => (
                                    <tr key={item.id} className="hover:bg-[#FAF7F2]/60 transition">
                                        <td className="p-3.5 font-bold text-[#1c4532]">{item.kode_batch}</td>
                                        <td className="p-3.5">
                                            <div className="font-semibold text-slate-800">{item.kategori_material} ({item.tipe_tekstil || 'Campuran'})</div>
                                            <div className="text-[10px] text-slate-400 capitalize">Peruntukan: {item.peruntukan}</div>
                                        </td>
                                        <td className="p-3.5 font-medium">{item.grade_kualitas}</td>
                                        <td className="p-3.5">
                                            <span className="font-bold text-slate-800">{item.berat_bersih} kg</span>
                                            <span className="text-[10px] text-slate-400 block">{item.jumlah_item || 0} pcs</span>
                                        </td>
                                        <td className="p-3.5 font-semibold text-slate-700">
                                            <span className="bg-slate-100 px-2 py-1 rounded-md text-slate-700 border border-slate-200">
                                                {item.lokasi_rak_gudang || 'Belum Ditentukan'}
                                            </span>
                                        </td>
                                        <td className="p-3.5">
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                                                item.status_stok === 'tersedia' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                                                item.status_stok === 'dialokasikan' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                                                'bg-slate-100 text-slate-600 border border-slate-200'
                                            }`}>
                                                {item.status_stok}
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
                                ))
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

            {/* Modal Edit Stok (UC-32) */}
            {editingStok && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 border border-[#E5DFD3]">
                        <div className="flex justify-between items-center border-b pb-3 mb-4">
                            <h3 className="font-bold text-base text-[#1c4532]">Edit Stok Batch: {editingStok.kode_batch}</h3>
                            <button onClick={() => setEditingStok(null)} className="text-slate-400 hover:text-slate-600 font-bold text-lg">&times;</button>
                        </div>

                        <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Kategori Material</label>
                                    <input
                                        type="text"
                                        value={editForm.data.kategori_material}
                                        onChange={(e) => editForm.setData('kategori_material', e.target.value)}
                                        className="w-full border-slate-300 rounded-lg p-2"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Tipe Tekstil</label>
                                    <input
                                        type="text"
                                        value={editForm.data.tipe_tekstil}
                                        onChange={(e) => editForm.setData('tipe_tekstil', e.target.value)}
                                        className="w-full border-slate-300 rounded-lg p-2"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Grade Kualitas</label>
                                    <select
                                        value={editForm.data.grade_kualitas}
                                        onChange={(e) => editForm.setData('grade_kualitas', e.target.value)}
                                        className="w-full border-slate-300 rounded-lg p-2"
                                    >
                                        <option value="Grade A">Grade A</option>
                                        <option value="Grade B">Grade B</option>
                                        <option value="Grade C">Grade C</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Berat Bersih (kg)</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={editForm.data.berat_bersih}
                                        onChange={(e) => editForm.setData('berat_bersih', e.target.value)}
                                        className="w-full border-slate-300 rounded-lg p-2"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Lokasi Rak Gudang</label>
                                    <input
                                        type="text"
                                        value={editForm.data.lokasi_rak_gudang}
                                        onChange={(e) => editForm.setData('lokasi_rak_gudang', e.target.value)}
                                        className="w-full border-slate-300 rounded-lg p-2"
                                        placeholder="Contoh: Rak A-01"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Status Stok</label>
                                    <select
                                        value={editForm.data.status_stok}
                                        onChange={(e) => editForm.setData('status_stok', e.target.value)}
                                        className="w-full border-slate-300 rounded-lg p-2"
                                    >
                                        <option value="tersedia">Tersedia</option>
                                        <option value="dialokasikan">Dialokasikan</option>
                                        <option value="terdistribusi">Terdistribusi</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Keterangan Tambahan</label>
                                <textarea
                                    value={editForm.data.keterangan}
                                    onChange={(e) => editForm.setData('keterangan', e.target.value)}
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
                        <h3 className="font-bold text-sm text-slate-800 mb-2">Konfirmasi Hapus Data Stok</h3>
                        <p className="text-slate-600 mb-4">Apakah Anda yakin ingin menghapus data batch stok ini dari inventaris gudang?</p>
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
