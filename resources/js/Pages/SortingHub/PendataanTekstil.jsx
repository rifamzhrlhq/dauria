import React from 'react';
import SortingHubLayout from '@/Layouts/SortingHubLayout';
import { useForm } from '@inertiajs/react';

export default function PendataanTekstil() {
    const { data, setData, post, processing, reset } = useForm({
        kategori_material: 'Katun',
        tipe_tekstil: 'Pakaian Bekas',
        peruntukan: 'reuse',
        grade_kualitas: 'Grade A',
        berat_bersih: '',
        jumlah_item: 1,
        lokasi_rak_gudang: '',
        keterangan: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/sortinghub/pendataan/simpan', {
            onSuccess: () => reset()
        });
    };

    return (
        <SortingHubLayout>
            <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow">
                <h1 className="text-xl font-bold text-slate-800 mb-2">Input Pendataan Tekstil Teruji (FR-27 / UC-29)</h1>
                <p className="text-xs text-slate-600 mb-6">Memasukkan data spesifikasi teknis dari tekstil yang telah diverifikasi ke dalam inventaris terpusat.</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori Material</label>
                            <select
                                value={data.kategori_material}
                                onChange={(e) => setData('kategori_material', e.target.value)}
                                className="w-full border-slate-300 rounded text-sm p-2"
                            >
                                <option value="Katun">Katun</option>
                                <option value="Denim">Denim</option>
                                <option value="Polyester">Polyester</option>
                                <option value="Wol">Wol</option>
                                <option value="Lainnya">Lainnya</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Tipe Tekstil</label>
                            <input
                                type="text"
                                value={data.tipe_tekstil}
                                onChange={(e) => setData('tipe_tekstil', e.target.value)}
                                className="w-full border-slate-300 rounded text-sm p-2"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Peruntukan Jalur</label>
                            <select
                                value={data.peruntukan}
                                onChange={(e) => setData('peruntukan', e.target.value)}
                                className="w-full border-slate-300 rounded text-sm p-2"
                            >
                                <option value="reuse">Reuse / Upcycle</option>
                                <option value="recycle">Recycle Serat</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Grade Kualitas</label>
                            <select
                                value={data.grade_kualitas}
                                onChange={(e) => setData('grade_kualitas', e.target.value)}
                                className="w-full border-slate-300 rounded text-sm p-2"
                            >
                                <option value="Grade A">Grade A (Sangat Baik)</option>
                                <option value="Grade B">Grade B (Baik)</option>
                                <option value="Grade C">Grade C (Perlu Daur Ulang)</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Berat Bersih (kg)</label>
                            <input
                                type="number"
                                step="0.1"
                                value={data.berat_bersih}
                                onChange={(e) => setData('berat_bersih', e.target.value)}
                                className="w-full border-slate-300 rounded text-sm p-2"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Item</label>
                            <input
                                type="number"
                                value={data.jumlah_item}
                                onChange={(e) => setData('jumlah_item', e.target.value)}
                                className="w-full border-slate-300 rounded text-sm p-2"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Lokasi Rak Gudang</label>
                            <input
                                type="text"
                                value={data.lokasi_rak_gudang}
                                onChange={(e) => setData('lokasi_rak_gudang', e.target.value)}
                                className="w-full border-slate-300 rounded text-sm p-2"
                                placeholder="Rak A-01"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Keterangan Tambahan</label>
                        <textarea
                            value={data.keterangan}
                            onChange={(e) => setData('keterangan', e.target.value)}
                            className="w-full border-slate-300 rounded text-sm p-2"
                            rows="3"
                        ></textarea>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded text-sm transition shadow"
                    >
                        Simpan ke Daftar Tekstil Inventaris
                    </button>
                </form>
            </div>
        </SortingHubLayout>
    );
}
