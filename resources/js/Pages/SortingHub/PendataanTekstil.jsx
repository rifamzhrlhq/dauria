import React, { useState } from 'react';
import { useForm, router } from '@inertiajs/react';
import SortingHubLayout from '@/Layouts/SortingHubLayout';

export default function PendataanTekstil({ verifiedFormulirs = [], stokTekstil = [] }) {
    const [selectedFormId, setSelectedFormId] = useState('');

    const { data, setData, post, processing, errors, reset } = useForm({
        formulir_id: '',
        kategori_material: 'Katun',
        tipe_tekstil: 'Pakaian Katun Bekas',
        peruntukan: 'reuse',
        grade_kualitas: 'Grade A',
        berat_bersih: '',
        jumlah_item: 10,
        keterangan: '',
        
    });

    const handleFormSelect = (e) => {
        const id = e.target.value;
        setSelectedFormId(id);
        const form = verifiedFormulirs.find(f => f.id.toString() === id);
        if (form) {
            setData(d => ({
                ...d,
                formulir_id: form.id,
                berat_bersih: form.berat_aktual || form.estimasi_berat || '',
                keterangan: `Didata dari Formulir ${form.kode_formulir} (${form.konsumen?.name || 'Konsumen'})`,
            }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('Kirim data:', data);
        post('/sortinghub/pendataan/simpan', {
            onSuccess: (page) => {
                console.log('Sukses! Flash:', page.props.flash);
                reset();
                setSelectedFormId('');
            },
            onError: (err) => console.log('Gagal validasi:', err),
            onFinish: () => console.log('Request selesai'),
        });
    };

    return (
        <SortingHubLayout activeTab="input">
            <div className="space-y-6">
                <div className="bg-white border border-slate-300 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                            Pendataan Tekstil Terverifikasi
                        </h2>
                        <p className="text-sm text-slate-400 mt-1">
                            Input spesifikasi material, grade kualitas, berat, dan jumlah untuk tekstil yang telah diverifikasi fisik.
                        </p>
                    </div>
                    <div className="bg-dauria-pine border border-emerald-100 px-4 py-2 rounded-lg text-right">
                        <span className="text-xs text-slate-300 font-medium block">Formulir Terverifikasi Siap Didata</span>
                        <span className="text-lg font-bold text-white">{verifiedFormulirs.length} Formulir</span>
                    </div>
                </div>

                {/* Section 1: Tabel Formulir Tekstil Terverifikasi */}
                {/* <div className="bg-white border border-slate-400 rounded-xl p-5 shadow-sm">
                    <h3 className="text-slate-800 font-semibold mb-3 flex items-center gap-2">
                        <span>✅</span> Daftar Formulir Tekstil Terverifikasi (Siap Didata)
                    </h3>
                    
                    {verifiedFormulirs.length === 0 ? (
                        <div className="text-center py-8 bg-slate-900/50 rounded-lg border border-dashed border-slate-700">
                            <p className="text-slate-400 text-sm">Belum ada formulir dengan status <span className="text-emerald-400 font-semibold">Diverifikasi</span>.</p>
                            <p className="text-xs text-slate-500 mt-1">Lakukan verifikasi dan penimbangan fisik di halaman Dashboard terlebih dahulu.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-slate-300">
                                <thead className="bg-white text-xs font-semibold text-slate-800 uppercase tracking-wider">
                                    <tr>
                                        <th className="p-3">Kode Formulir</th>
                                        <th className="p-3">Konsumen</th>
                                        <th className="p-3">Berat Aktual (Timbangan)</th>
                                        <th className="p-3">Status Verifikasi</th>
                                        <th className="p-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-700/50">
                                    {verifiedFormulirs.map((form) => (
                                        <tr key={form.id} className="hover:bg-slate-750">
                                            <td className="p-3 font-semibold text-emerald-400">{form.kode_formulir}</td>
                                            <td className="p-3">{form.konsumen?.name || 'Konsumen'}</td>
                                            <td className="p-3 font-medium text-white">{form.berat_aktual || form.estimasi_berat} kg</td>
                                            <td className="p-3">
                                                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800">
                                                    Diverifikasi
                                                </span>
                                            </td>
                                            <td className="p-3 text-right">
                                                <button
                                                    onClick={() => {
                                                        setSelectedFormId(form.id.toString());
                                                        setData(d => ({
                                                            ...d,
                                                            formulir_id: form.id,
                                                            berat_bersih: form.berat_aktual || form.estimasi_berat || '',
                                                            keterangan: `Didata dari ${form.kode_formulir} (${form.konsumen?.name || 'Konsumen'})`,
                                                        }));
                                                    }}
                                                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold transition"
                                                >
                                                    Pilih untuk Didata
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div> */}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-white border border-slate-300 rounded-xl p-5 shadow-sm">
                        <h3 className="text-base font-semibold text-slate-800 mb-4">
                            Input Spesifikasi Tekstil Terverifikasi ke Stok Inventaris
                        </h3>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-400 mb-1">
                                    Pilih Formulir Terverifikasi
                                </label>
                                <select
                                    value={selectedFormId}
                                    onChange={handleFormSelect}
                                    className="w-full bg-slate-100 border border-slate-300 rounded-lg p-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500"
                                >
                                    <option value="">-- Pilih Formulir Tekstil --</option>
                                    {verifiedFormulirs.map(f => (
                                        <option key={f.id} value={f.id}>
                                            {f.kode_formulir} - {f.konsumen?.name} ({f.berat_aktual || f.estimasi_berat} kg)
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1">Kategori Material</label>
                                    <select
                                        value={data.kategori_material}
                                        onChange={e => setData('kategori_material', e.target.value)}
                                        className={`w-full bg-slate-100 border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 transition-colors ${data.kategori_material ? 'text-slate-400' : 'text-slate-900'}`}
                                    >
                                        <option value="Katun">Katun (Cotton)</option>
                                        <option value="Denim">Denim</option>
                                        <option value="Polyester">Polyester</option>
                                        <option value="Wol">Wol (Wool)</option>
                                        <option value="Campuran">Campuran / Mix</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1">Peruntukan Pengolahan</label>
                                    <select
                                        value={data.peruntukan}
                                        onChange={e => setData('peruntukan', e.target.value)}
                                        className={`w-full bg-slate-100 border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 transition-colors ${data.peruntukan ? 'text-slate-400' : 'text-slate-900'}`}
                                    >
                                        <option value="reuse">Daur Pakai (Reuse / Upcycle)</option>
                                        <option value="recycle">Daur Ulang (Recycle / Daur Ulang Serat)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1">Grade Kualitas</label>
                                    <select
                                        value={data.grade_kualitas}
                                        onChange={e => setData('grade_kualitas', e.target.value)}
                                        className={`w-full bg-slate-100 border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 transition-colors ${data.grade_kualitas ? 'text-slate-400' : 'text-slate-900'}`}
                                    >
                                        <option value="Grade A">Grade A (Sangat Layak / Utuh)</option>
                                        <option value="Grade B">Grade B (Bagus / Sedikit Noda)</option>
                                        <option value="Grade C">Grade C (Perlu Daur Ulang)</option>
                                    </select>
                                </div>

                                {/* <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1">Lokasi Rak Gudang</label>
                                    <input
                                        type="text"
                                        value={data.lokasi_rak_gudang}
                                        onChange={e => setData('lokasi_rak_gudang', e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white"
                                        placeholder="Contoh: Rak A-01"
                                    />
                                </div> */}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1">Berat Bersih (kg)</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={data.berat_bersih}
                                        onChange={e => setData('berat_bersih', e.target.value)}
                                        className="w-full bg-slate-100 border border-slate-300 rounded-lg p-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500"
                                        placeholder="12.0"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1">Jumlah Item (Pcs)</label>
                                    <input
                                        type="number"
                                        value={data.jumlah_item}
                                        onChange={e => setData('jumlah_item', e.target.value)}
                                        className="w-full bg-slate-100 border border-slate-300 rounded-lg p-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500"
                                        placeholder="10"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-400 mb-1">Catatan / Keterangan</label>
                                <textarea
                                    value={data.keterangan}
                                    onChange={e => setData('keterangan', e.target.value)}
                                    rows="2"
                                    className="w-full bg-slate-100 border border-slate-300 rounded-lg p-2.5 text-sm text-slate-400 focus:ring-2 focus:ring-emerald-500"
                                    placeholder="Catatan tambahan spesifikasi material..."
                                ></textarea>
                            </div>

                            {Object.keys(errors).length > 0 && (
                                <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-600">
                                    {Object.entries(errors).map(([key, msg]) => (
                                        <p key={key}>
                                            <strong>{key}:</strong> {msg}
                                        </p>
                                    ))}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full py-3 bg-dauria-pine hover:bg-[#233f35] font-semibold text-white rounded-lg shadow-lg shadow-emerald-950/50 transition"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan ke Stok Inventaris Hub'}
                            </button>
                        </form>
                    </div>

                    {/* <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-sm flex flex-col justify-between">
                        <div>
                            <h4 className="font-semibold text-white text-sm mb-3">📦 Stok Inventaris Terdaftar</h4>
                            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                                {stokTekstil.length === 0 ? (
                                    <p className="text-xs text-slate-500 italic">Belum ada barang di inventaris.</p>
                                ) : (
                                    stokTekstil.map(stok => (
                                        <div key={stok.id} className="p-3 bg-slate-900 rounded-lg border border-slate-700/70">
                                            <div className="flex justify-between items-start">
                                                <span className="text-xs font-bold text-emerald-400">{stok.kode_batch}</span>
                                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 uppercase">{stok.peruntukan}</span>
                                            </div>
                                            <p className="text-xs font-medium text-white mt-1">{stok.kategori_material} ({stok.grade_kualitas})</p>
                                            <div className="flex justify-between items-center text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-800">
                                                <span>{stok.berat_bersih} kg ({stok.jumlah_item} pcs)</span>
                                                <span className="text-emerald-400 font-medium">{stok.lokasi_rak_gudang}</span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div> */}
                </div>
            </div>
        </SortingHubLayout>
    );
}
