import React, { useState } from 'react';
import GudangLayout from '@/Layouts/GudangLayout';
import { useForm } from '@inertiajs/react';

export default function VerifikasiPengaduan({ pengaduanList = [] }) {
    const [selectedDispute, setSelectedDispute] = useState(null);
    const [rejectModal, setRejectModal] = useState(false);
    const [rejectReason, setRejectReason] = useState('');

    const verifyForm = useForm({
        hasil_verifikasi: 'diterima',
        alasan_penolakan: '',
    });

    const handleAcceptDispute = (item) => {
        verifyForm.post(`/gudang/pengaduan/verifikasi/${item.id}`, {
            data: {
                hasil_verifikasi: 'diterima',
                alasan_penolakan: ''
            },
            onSuccess: () => {
                setSelectedDispute(null);
            }
        });
    };

    const handleRejectSubmit = (e) => {
        e.preventDefault();
        if (!selectedDispute) return;

        verifyForm.post(`/gudang/pengaduan/verifikasi/${selectedDispute.id}`, {
            data: {
                hasil_verifikasi: 'ditolak',
                alasan_penolakan: rejectReason || 'Klaim pengaduan tidak memenuhi kriteria verifikasi fisik gudang.'
            },
            onSuccess: () => {
                setRejectModal(false);
                setSelectedDispute(null);
                setRejectReason('');
            }
        });
    };

    const totalMasuk = pengaduanList.length;
    const totalDiterima = pengaduanList.filter(p => p.hasil_verifikasi === 'diterima').length;
    const totalDitolak = pengaduanList.filter(p => p.hasil_verifikasi === 'ditolak').length;
    const totalPending = pengaduanList.filter(p => !p.hasil_verifikasi || p.hasil_verifikasi === 'pending').length;

    return (
        <GudangLayout activeTab="pengaduan">
            {/* Header Section */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Verifikasi & Penolakan Pengaduan Mitra</h1>
                <p className="text-xs text-slate-500 mt-1">
                    Mengevaluasi form pengaduan, memverifikasi & terima, atau menolak dengan alasan
                </p>
            </div>

            {/* KPI Summary Cards */}
            {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-2xl border border-[#E5DFD3] p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-400">Total Pengaduan Masuk</div>
                    <div className="text-2xl font-extrabold text-[#1c4532] mt-1">{totalMasuk} Form</div>
                    <div className="text-[11px] text-slate-500 mt-1">Klaim ketidaksesuaian barang</div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E5DFD3] p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-400">Menunggu Evaluasi</div>
                    <div className="text-2xl font-extrabold text-amber-600 mt-1">{totalPending} Form</div>
                    <div className="text-[11px] text-slate-500 mt-1">Memerlukan verifikasi staf</div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E5DFD3] p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-400">Diterima (Pengiriman Ulang)</div>
                    <div className="text-2xl font-extrabold text-emerald-600 mt-1">{totalDiterima} Form</div>
                    <div className="text-[11px] text-slate-500 mt-1">Disetujui penggantian barang</div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E5DFD3] p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-400">Ditolak (Klaim Gugur)</div>
                    <div className="text-2xl font-extrabold text-rose-600 mt-1">{totalDitolak} Form</div>
                    <div className="text-[11px] text-slate-500 mt-1">Disertai alasan penolakan</div>
                </div>
            </div> */}

            {/* Complaints Main Table */}
            <div className="bg-white rounded-2xl border border-[#E5DFD3] shadow-sm overflow-hidden">
                <div className="p-4 bg-[#FAF7F2] border-b border-[#E5DFD3] flex items-center justify-between">
                    <h2 className="font-bold text-sm text-[#1c4532]">Daftar Formulir Pengaduan Mitra</h2>
                    <span className="text-xs text-slate-500">Menampilkan {pengaduanList.length} klaim</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-600">
                        <thead className="bg-[#FAF7F2] border-b border-[#E5DFD3] text-[11px] uppercase font-bold text-slate-500">
                            <tr>
                                <th className="p-3.5">Nama Mitra</th>
                                <th className="p-3.5">Kode Pengiriman</th>
                                <th className="p-3.5">Kategori Kendala</th>
                                <th className="p-3.5">Deskripsi Masalah</th>
                                <th className="p-3.5">Hasil Verifikasi</th>
                                <th className="p-3.5">Aksi Evaluasi Gudang</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {pengaduanList.length > 0 ? (
                                pengaduanList.map((item) => (
                                    <tr key={item.id} className="hover:bg-[#FAF7F2]/60 transition">
                                        <td className="p-3.5 font-bold text-slate-800">
                                            {item.mitra?.name || 'Mitra Daur Ulang'}
                                            <div className="text-[10px] text-slate-400 font-normal">ID Mitra: #{item.mitra_id}</div>
                                        </td>
                                        <td className="p-3.5 font-semibold text-[#1c4532]">
                                            {item.pengiriman?.kode_pengiriman || 'SHIP-001'}
                                        </td>
                                        <td className="p-3.5 font-medium text-slate-700">
                                            <span className="bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md font-semibold text-[11px]">
                                                {item.kategori_masalah}
                                            </span>
                                        </td>
                                        <td className="p-3.5 text-slate-600 max-w-xs">
                                            <div className="font-medium text-slate-700">{item.deskripsi_masalah}</div>
                                            {item.alasan_penolakan && (
                                                <div className="text-[10px] text-rose-700 mt-1 bg-rose-50 p-1.5 rounded border border-rose-100">
                                                    <strong>Alasan Penolakan:</strong> {item.alasan_penolakan}
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-3.5">
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                                                item.hasil_verifikasi === 'diterima' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                                                item.hasil_verifikasi === 'ditolak' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                                                'bg-amber-100 text-amber-800 border border-amber-200 animate-pulse'
                                            }`}>
                                                {item.hasil_verifikasi || 'Menunggu Evaluasi'}
                                            </span>
                                        </td>
                                        <td className="p-3.5 space-x-1.5">
                                            {item.hasil_verifikasi === 'diterima' ? (
                                                <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                                                    ✅ Pengiriman Ulang Dijadwalkan
                                                </span>
                                            ) : item.hasil_verifikasi === 'ditolak' ? (
                                                <span className="text-[11px] text-rose-700 font-bold bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                                                    ❌ Klaim Ditolak
                                                </span>
                                            ) : (
                                                <div className="flex space-x-1">
                                                    <button
                                                        onClick={() => handleAcceptDispute(item)}
                                                        className="bg-[#1c4532] hover:bg-[#153627] text-white text-[11px] px-2.5 py-1.5 rounded-lg font-semibold transition shadow-sm"
                                                    >
                                                        Terima & Kirim Ulang
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setSelectedDispute(item);
                                                            setRejectModal(true);
                                                        }}
                                                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] px-2 py-1.5 rounded-lg font-semibold transition"
                                                    >
                                                        Tolak Klaim
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-slate-400">
                                        Belum ada formulir pengaduan mitra yang diajukan.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Penolakan Pengaduan */}
            {rejectModal && selectedDispute && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-[#E5DFD3] text-xs">
                        <div className="flex justify-between items-center border-b pb-3 mb-4">
                            <h3 className="font-bold text-sm text-rose-700">Form Penolakan Pengaduan</h3>
                            <button onClick={() => setRejectModal(false)} className="text-slate-400 hover:text-slate-600 font-bold text-lg">&times;</button>
                        </div>

                        <form onSubmit={handleRejectSubmit} className="space-y-4">
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Kode Pengaduan / Pengiriman</label>
                                <input
                                    type="text"
                                    value={selectedDispute.pengiriman?.kode_pengiriman || 'SHIP-001'}
                                    disabled
                                    className="w-full bg-[#FAF7F2] border border-[#E5DFD3] rounded-lg p-2 font-bold text-slate-700"
                                />
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Alasan Penolakan Pengaduan</label>
                                <textarea
                                    value={rejectReason}
                                    onChange={(e) => setRejectReason(e.target.value)}
                                    className="w-full border-slate-300 rounded-lg p-2.5"
                                    rows="3"
                                    placeholder="Contoh: Bukti foto pengaduan tidak jelas atau kerusakan terjadi di luar pengiriman..."
                                    required
                                ></textarea>
                            </div>

                            <div className="flex justify-end space-x-2 pt-2 border-t">
                                <button
                                    type="button"
                                    onClick={() => setRejectModal(false)}
                                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-rose-600 text-white rounded-lg font-semibold hover:bg-rose-700"
                                >
                                    Konfirmasi & Tolak Pengaduan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </GudangLayout>
    );
}
