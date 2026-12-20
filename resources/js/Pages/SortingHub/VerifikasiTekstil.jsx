import React, { useState } from 'react';
import SortingHubLayout from '@/Layouts/SortingHubLayout';
import { useForm } from '@inertiajs/react';

export default function VerifikasiTekstil({ formulirList }) {
    const [selectedForm, setSelectedForm] = useState(formulirList?.[0] || null);
    const [warningModal, setWarningModal] = useState(false);

    const verifikasiForm = useForm({
        berat_aktual: selectedForm?.berat_aktual || '',
        catatan_tambahan: selectedForm?.catatan_tambahan || '',
    });

    const warningForm = useForm({
        alasan_peringatan: '',
    });

    const handleSelectRow = (item) => {
        setSelectedForm(item);
        verifikasiForm.setData({
            berat_aktual: item.berat_aktual || '',
            catatan_tambahan: item.catatan_tambahan || '',
        });
    };

    const handleVerifikasiSubmit = (e) => {
        e.preventDefault();
        if (!selectedForm) return;
        verifikasiForm.post(`/sortinghub/verifikasi/${selectedForm.id}`, {
            onSuccess: () => {
                verifikasiForm.reset();
            }
        });
    };

    const handleWarningSubmit = (e) => {
        e.preventDefault();
        if (!selectedForm) return;
        warningForm.post(`/sortinghub/peringatan/${selectedForm.id}`, {
            onSuccess: () => {
                setWarningModal(false);
                warningForm.reset();
            }
        });
    };

    const handleTolak = () => {
        if (!selectedForm) return;
        if (confirm('Apakah Anda yakin ingin menolak verifikasi formulir ini?')) {
            verifikasiForm.post(`/sortinghub/tolak/${selectedForm.id}`);
        }
    };

    return (
        <SortingHubLayout currentTab="dashboard">
            <div className="flex gap-6 items-start">
                {/* Left Card: Data Formulir Tekstil */}
                <div className="flex-1 bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                    <h1 className="text-xl font-extrabold text-slate-900 mb-6">Data Formulir Tekstil</h1>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="text-slate-400 text-xs font-bold border-b border-slate-100">
                                    <th className="pb-4 font-semibold">Konsumen ID</th>
                                    <th className="pb-4 font-semibold">Berat</th>
                                    <th className="pb-4 font-semibold text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {formulirList?.map((item) => {
                                    const isSelected = selectedForm?.id === item.id;
                                    return (
                                        <tr
                                            key={item.id}
                                            onClick={() => handleSelectRow(item)}
                                            className={`cursor-pointer transition-colors ${
                                                isSelected ? 'bg-emerald-50/50' : 'hover:bg-slate-50/80'
                                            }`}
                                        >
                                            <td className="py-4">
                                                <p className="font-bold text-slate-900">{item.kode_formulir}</p>
                                                <p className="text-xs text-slate-500">{item.konsumen?.name || 'Konsumen'}</p>
                                            </td>
                                            <td className="py-4 text-slate-600 font-medium">
                                                <span>Est: {item.estimasi_berat} kg</span>
                                                {item.berat_aktual ? (
                                                    <span className="block text-xs font-semibold text-emerald-700">
                                                        Aktual: {item.berat_aktual} kg
                                                    </span>
                                                ) : null}
                                            </td>
                                            <td className="py-4 text-right">
                                                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold capitalize ${
                                                    item.status_verifikasi === 'diverifikasi'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : item.status_verifikasi === 'peringatan'
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : item.status_verifikasi === 'ditolak'
                                                        ? 'bg-rose-100 text-rose-800'
                                                        : 'bg-slate-100 text-slate-700'
                                                }`}>
                                                    {item.status_verifikasi}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right Card: Detail & Verification Panel */}
                <div className="w-80 bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col">
                    {selectedForm ? (
                        <div>
                            {/* Textile Photo Frame */}
                            <div className="w-full h-44 bg-slate-100 rounded-2xl border border-dashed border-slate-300 flex items-center justify-center text-slate-400 font-semibold mb-6 overflow-hidden relative">
                                {selectedForm.foto_tumpukan ? (
                                    <img
                                        src={selectedForm.foto_tumpukan}
                                        alt="Foto Tekstil"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center">
                                        <svg className="w-10 h-10 mb-1 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span className="text-xs text-slate-400">img</span>
                                    </div>
                                )}
                            </div>

                            {/* Info Fields */}
                            <div className="space-y-4 mb-6">
                                <div>
                                    <label className="block text-xs font-bold text-slate-900 mb-1">Konsumen ID:</label>
                                    <div className="bg-slate-50 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 border border-slate-200">
                                        {selectedForm.kode_formulir} ({selectedForm.konsumen?.name})
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-900 mb-1">Berat:</label>
                                    <div className="bg-slate-50 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 border border-slate-200">
                                        Est: {selectedForm.estimasi_berat} kg {selectedForm.berat_aktual ? `| Aktual: ${selectedForm.berat_aktual} kg` : ''}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-900 mb-1">Status:</label>
                                    <div className="bg-slate-50 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 border border-slate-200 capitalize">
                                        {selectedForm.status_verifikasi}
                                    </div>
                                </div>
                            </div>

                            {/* Verification Form */}
                            <form onSubmit={handleVerifikasiSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-900 mb-1">Input Berat Aktual (kg)</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={verifikasiForm.data.berat_aktual}
                                        onChange={(e) => verifikasiForm.setData('berat_aktual', e.target.value)}
                                        className="w-full border-slate-200 text-slate-300 hover:text-slate-600 rounded-xl text-xs font-semibold p-2.5 focus:ring-[#2D4F43] focus:border-[#2D4F43]"
                                        placeholder="0.0"
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={verifikasiForm.processing}
                                    className="w-full bg-[#2D4F43] hover:bg-[#233f35] text-white font-bold py-3 rounded-2xl text-xs transition shadow-sm"
                                >
                                    {selectedForm.status_verifikasi === 'diverifikasi' ? 'Perbarui Status' : 'Verifikasi'}
                                </button>
                            </form>

                            {/* Additional Actions */}
                            <div className="mt-4 flex flex-col space-y-2 text-center">
                                <button
                                    type="button"
                                    onClick={() => setWarningModal(true)}
                                    className="text-[11px] font-semibold text-amber-600 hover:underline"
                                >
                                    Berikan Peringatan
                                </button>
                                <button
                                    type="button"
                                    onClick={handleTolak}
                                    className="text-[11px] font-semibold text-rose-600 hover:underline"
                                >
                                    Tolak Verifikasi
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-12 text-slate-400 text-xs font-medium">
                            Pilih formulir di sebelah kiri untuk melihat detail.
                        </div>
                    )}
                </div>
            </div>

            {/* Warning Modal */}
            {warningModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl shadow-xl p-6 max-w-sm w-full">
                        <h3 className="text-base font-bold text-slate-900 mb-2">Terbitkan Peringatan (FR-24)</h3>
                        <p className="text-xs text-slate-500 mb-4">
                            Peringatan diterbitkan jika terjadi penulisan data fiktif atau berat aktual kurang dari 50% estimasi.
                        </p>

                        <form onSubmit={handleWarningSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">Alasan Peringatan</label>
                                <input
                                    type="text"
                                    value={warningForm.data.alasan_peringatan}
                                    onChange={(e) => warningForm.setData('alasan_peringatan', e.target.value)}
                                    className="w-full border-slate-200 rounded-xl text-xs p-2.5"
                                    placeholder="Contoh: Barang tidak sesuai deskripsi"
                                    required
                                />
                            </div>

                            <div className="flex justify-end space-x-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setWarningModal(false)}
                                    className="bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-xs font-semibold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-amber-700"
                                >
                                    Terbitkan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </SortingHubLayout>
    );
}
