import React from 'react';
import SortingHubLayout from '@/Layouts/SortingHubLayout';
import { useForm } from '@inertiajs/react';

export default function PendataanTekstil({ verifiedFormulir, stokTekstil }) {
    const { data, setData, post, processing, reset } = useForm({
        formulir_id: '',
        kategori_material: 'Katun',
        tipe_tekstil: 'Atasan / Kaos',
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
        <SortingHubLayout currentTab="pendataan">
            <div className="max-w-3xl mx-auto bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Pendataan Formulir Tekstil</h1>
                <p className="text-xs text-slate-500 mb-8">
                    Mendata spesifikasi teknis barang terverifikasi ke dalam inventaris gudang (FR-27 / UC-29).
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Select Verified Form */}
                    <div>
                        <label className="block text-xs font-bold text-slate-900 mb-1.5">
                            Pilih Formulir Terverifikasi
                        </label>
                        <select
                            value={data.formulir_id}
                            onChange={(e) => setData('formulir_id', e.target.value)}
                            className="w-full border-slate-200 rounded-xl text-xs font-medium p-3 focus:ring-[#2D4F43] focus:border-[#2D4F43]"
                        >
                            <option value="">-- Pilih Formulir Terverifikasi --</option>
                            {verifiedFormulir?.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.kode_formulir} - {item.konsumen?.name} ({item.berat_aktual || item.estimasi_berat} kg)
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className="block text-xs font-bold text-slate-900 mb-1.5">Material Utama</label>
                            <select
                                value={data.kategori_material}
                                onChange={(e) => setData('kategori_material', e.target.value)}
                                className="w-full border-slate-200 rounded-xl text-xs font-medium p-3 focus:ring-[#2D4F43] focus:border-[#2D4F43]"
                            >
                                <option value="Katun">Katun (Cotton)</option>
                                <option value="Denim">Denim</option>
                                <option value="Polyester">Polyester / Sintetis</option>
                                <option value="Wol">Wol / Rajut</option>
                                <option value="Lainnya">Lainnya</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-900 mb-1.5">Kategori Pakaian / Tipe</label>
                            <select
                                value={data.tipe_tekstil}
                                onChange={(e) => setData('tipe_tekstil', e.target.value)}
                                className="w-full border-slate-200 rounded-xl text-xs font-medium p-3 focus:ring-[#2D4F43] focus:border-[#2D4F43]"
                            >
                                <option value="Atasan / Kaos">Atasan / Kaos / Kemeja</option>
                                <option value="Celana">Celana / Jeans</option>
                                <option value="Jaket / Outer">Jaket / Outerwear</option>
                                <option value="Pakaian Bekas Campuran">Pakaian Bekas Campuran</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className="block text-xs font-bold text-slate-900 mb-1.5">Peruntukan</label>
                            <select
                                value={data.peruntukan}
                                onChange={(e) => setData('peruntukan', e.target.value)}
                                className="w-full border-slate-200 rounded-xl text-xs font-medium p-3 focus:ring-[#2D4F43] focus:border-[#2D4F43]"
                            >
                                <option value="reuse">Reuse / Upcycle</option>
                                <option value="recycle">Recycle Serat</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-900 mb-1.5">Grade Kualitas</label>
                            <select
                                value={data.grade_kualitas}
                                onChange={(e) => setData('grade_kualitas', e.target.value)}
                                className="w-full border-slate-200 rounded-xl text-xs font-medium p-3 focus:ring-[#2D4F43] focus:border-[#2D4F43]"
                            >
                                <option value="Grade A">Grade A (Siap Reuse / Baik)</option>
                                <option value="Grade B">Grade B (Layak Pakai)</option>
                                <option value="Grade C">Grade C (Perlu Daur Ulang)</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-5">
                        <div>
                            <label className="block text-xs font-bold text-slate-900 mb-1.5">Berat Timbangan (kg)</label>
                            <input
                                type="number"
                                step="0.1"
                                value={data.berat_bersih}
                                onChange={(e) => setData('berat_bersih', e.target.value)}
                                className="w-full border-slate-200 rounded-xl text-xs font-medium p-3 focus:ring-[#2D4F43] focus:border-[#2D4F43]"
                                placeholder="5.8"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-900 mb-1.5">Jumlah Item</label>
                            <input
                                type="number"
                                value={data.jumlah_item}
                                onChange={(e) => setData('jumlah_item', e.target.value)}
                                className="w-full border-slate-200 rounded-xl text-xs font-medium p-3 focus:ring-[#2D4F43] focus:border-[#2D4F43]"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-900 mb-1.5">Lokasi Rak Storage Hub</label>
                            <input
                                type="text"
                                value={data.lokasi_rak_gudang}
                                onChange={(e) => setData('lokasi_rak_gudang', e.target.value)}
                                className="w-full border-slate-200 rounded-xl text-xs font-medium p-3 focus:ring-[#2D4F43] focus:border-[#2D4F43]"
                                placeholder="Rak HUB-A3 / Box 12"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-900 mb-1.5">Keterangan Tambahan</label>
                        <textarea
                            value={data.keterangan}
                            onChange={(e) => setData('keterangan', e.target.value)}
                            className="w-full border-slate-200 rounded-xl text-xs font-medium p-3 focus:ring-[#2D4F43] focus:border-[#2D4F43]"
                            rows="3"
                            placeholder="Pakaian katun bersih, terpilah rapi, siap disetor ke gudang..."
                        ></textarea>
                    </div>

                    <div className="pt-4 flex space-x-3">
                        <button
                            type="submit"
                            disabled={processing}
                            className="flex-1 bg-[#2D4F43] hover:bg-[#233f35] text-white font-bold py-3.5 rounded-2xl text-xs transition shadow-sm"
                        >
                            Simpan ke Stok Inventaris Hub
                        </button>

                        <button
                            type="button"
                            onClick={() => reset()}
                            className="px-6 border border-slate-200 text-slate-700 font-semibold py-3.5 rounded-2xl text-xs hover:bg-slate-50 transition"
                        >
                            Reset Form
                        </button>
                    </div>
                </form>
            </div>
        </SortingHubLayout>
    );
}
