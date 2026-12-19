import React, { useState } from 'react';
import SortingHubLayout from '@/Layouts/SortingHubLayout';
import { useForm } from '@inertiajs/react';

export default function VerifikasiTekstil({ formulirList }) {
    const [selectedForm, setSelectedForm] = useState(null);
    const [warningModal, setWarningModal] = useState(false);

    const verifikasiForm = useForm({
        berat_aktual: '',
        catatan_tambahan: '',
    });

    const warningForm = useForm({
        alasan_peringatan: '',
    });

    const handleVerifikasiSubmit = (e) => {
        e.preventDefault();
        verifikasiForm.post(`/sortinghub/verifikasi/${selectedForm.id}`, {
            onSuccess: () => {
                setSelectedForm(null);
                verifikasiForm.reset();
            }
        });
    };

    const handleWarningSubmit = (e) => {
        e.preventDefault();
        warningForm.post(`/sortinghub/peringatan/${selectedForm.id}`, {
            onSuccess: () => {
                setWarningModal(false);
                setSelectedForm(null);
                warningForm.reset();
            }
        });
    };

    return (
        <SortingHubLayout>
            <div className="mb-6">
                <span className="bg-white rounded-lg shadow px-2 py-1 text-2xl font-semibold text-slate-500">
                    Daftar Formulir Pendataan Tekstil
                </span>
                
                {/* <p className="text-sm text-slate-600">Pemeriksaan fisik paket tekstil konsumen, verifikasi berat aktual, dan pemicuan peringatan data fiktif.</p> */}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Table List Formulir */}
                <div className="lg:col-span-2 bg-white rounded-lg shadow overflow-hidden">
                    {/* <div className="p-4 bg-whitee border-b font-semibold text-slate-500">Daftar Formulir Pendataan Tekstil</div> */}
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-100 text-xs uppercase font-semibold text-slate-500">
                            <tr>
                                <th className="p-3">Kode Form</th>
                                <th className="p-3">Konsumen</th>
                                <th className="p-3">Est. Berat</th>
                                <th className="p-3">Status Verifikasi</th>
                                <th className="p-3">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {formulirList?.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50">
                                    <td className="p-3 font-medium text-slate-800">{item.kode_formulir}</td>
                                    <td className="p-3">{item.konsumen?.name || 'Konsumen'}</td>
                                    <td className="p-3">{item.estimasi_berat} kg</td>
                                    <td className="p-3">
                                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                            item.status_verifikasi === 'diverifikasi' ? 'bg-emerald-100 text-emerald-800' :
                                            item.status_verifikasi === 'peringatan' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                                        }`}>
                                            {item.status_verifikasi}
                                        </span>
                                    </td>
                                    <td className="p-3">
                                        <button
                                            onClick={() => setSelectedForm(item)}
                                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-3 py-1.5 rounded transition"
                                        >
                                            Periksa Form
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Detail & Action Card */}
                <div className="bg-white rounded-lg shadow p-5">
                    {selectedForm ? (
                        <div>
                            <h2 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">Detail Formulir: {selectedForm.kode_formulir}</h2>
                            <div className="space-y-2 text-sm text-slate-600 mb-6">
                                <p><span className="font-semibold">Konsumen:</span> {selectedForm.konsumen?.name}</p>
                                <p><span className="font-semibold">Metode Pengiriman:</span> {selectedForm.metode_pengiriman}</p>
                                <p><span className="font-semibold">Estimasi Berat:</span> {selectedForm.estimasi_berat} kg</p>
                                <p><span className="font-semibold">Berat Aktual:</span> {selectedForm.berat_aktual ? `${selectedForm.berat_aktual} kg` : 'Belum Ditimbang'}</p>
                            </div>

                            {/* Form Input Hasil Verifikasi */}
                            <form onSubmit={handleVerifikasiSubmit} className="space-y-4 mb-6">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Input Berat Aktual (kg)</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={verifikasiForm.data.berat_aktual}
                                        onChange={(e) => verifikasiForm.setData('berat_aktual', e.target.value)}
                                        className="w-full border-slate-300 rounded text-sm p-2"
                                        placeholder="0.0"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Hasil Pemeriksaan Physical</label>
                                    <textarea
                                        value={verifikasiForm.data.catatan_tambahan}
                                        onChange={(e) => verifikasiForm.setData('catatan_tambahan', e.target.value)}
                                        className="w-full border-slate-300 rounded text-sm p-2"
                                        rows="2"
                                    ></textarea>
                                </div>
                                <button
                                    type="submit"
                                    disabled={verifikasiForm.processing}
                                    className="w-full bg-emerald-600 text-white font-semibold py-2 rounded text-xs hover:bg-emerald-700 transition"
                                >
                                    Konfirmasi & Verifikasi Tekstil
                                </button>
                            </form>

                            {/* Tombol Berikan Peringatan */}
                            <div className="border-t pt-4">
                                <button
                                    onClick={() => setWarningModal(true)}
                                    className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2 rounded text-xs transition"
                                >
                                    Berikan Peringatan (Data Fiktif)
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-12 text-slate-400 text-sm">
                            Pilih salah satu formulir dari tabel di samping untuk mulai memverifikasi.
                        </div>
                    )}
                </div>
            </div>

            {/* Pop-Up Modal Peringatan */}
            {warningModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full">
                        <h3 className="text-lg font-bold text-slate-800 mb-2">Konfirmasi Penerbitan Peringatan</h3>
                        <p className="text-xs text-slate-600 mb-4">Apakah Anda yakin ingin menerbitkan peringatan untuk formulir ini karena ketidaksesuaian atau data fiktif?</p>

                        <form onSubmit={handleWarningSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Alasan Peringatan</label>
                                <input
                                    type="text"
                                    value={warningForm.data.alasan_peringatan}
                                    onChange={(e) => warningForm.setData('alasan_peringatan', e.target.value)}
                                    className="w-full border-slate-300 rounded text-sm p-2"
                                    placeholder="Contoh: Barang tidak sesuai deskripsi"
                                    required
                                />
                            </div>
                            <div className="flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setWarningModal(false)}
                                    className="bg-slate-200 text-slate-700 px-4 py-2 rounded text-xs font-semibold"
                                >
                                    Tidak
                                </button>
                                <button
                                    type="submit"
                                    className="bg-amber-600 text-white px-4 py-2 rounded text-xs font-semibold hover:bg-amber-700"
                                >
                                    Ya, Terbitkan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </SortingHubLayout>
    );
}
