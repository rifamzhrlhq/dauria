import React from 'react';
import GudangLayout from '@/Layouts/GudangLayout';
import { useForm } from '@inertiajs/react';

export default function VerifikasiPengaduan({ pengaduanList }) {
    const { data, setData, post, processing } = useForm({
        hasil_verifikasi: 'diterima',
        alasan_penolakan: '',
    });

    const handleAction = (id, result) => {
        post(`/gudang/pengaduan/verifikasi/${id}`, {
            data: {
                hasil_verifikasi: result,
                alasan_penolakan: result === 'ditolak' ? 'Klaim tidak memenuhi kriteria verifikasi fisik.' : ''
            }
        });
    };

    return (
        <GudangLayout>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Verifikasi & Penolakan Form Pengaduan Mitra (FR-34, FR-35, FR-36)</h1>
                <p className="text-sm text-slate-600">Mengevaluasi klaim ketidaksesuaian barang dari mitra dan memproses pengiriman pengganti atau penolakan.</p>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-200 text-xs font-bold text-slate-700 uppercase">
                        <tr>
                            <th className="p-3">Mitra</th>
                            <th className="p-3">Kode Pengiriman</th>
                            <th className="p-3">Kategori Masalah</th>
                            <th className="p-3">Deskripsi</th>
                            <th className="p-3">Hasil Verifikasi</th>
                            <th className="p-3">Aksi Staf Gudang</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {pengaduanList?.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50">
                                <td className="p-3 font-semibold text-slate-800">{item.mitra?.name}</td>
                                <td className="p-3">{item.pengiriman?.kode_pengiriman}</td>
                                <td className="p-3">{item.kategori_masalah}</td>
                                <td className="p-3 text-xs">{item.deskripsi_masalah}</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                        item.hasil_verifikasi === 'diterima' ? 'bg-emerald-100 text-emerald-800' :
                                        item.hasil_verifikasi === 'ditolak' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                                    }`}>
                                        {item.hasil_verifikasi}
                                    </span>
                                </td>
                                <td className="p-3 space-x-2">
                                    <button
                                        onClick={() => handleAction(item.id, 'diterima')}
                                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-2.5 py-1 rounded font-semibold transition"
                                    >
                                        Terima & Kirim Ulang
                                    </button>
                                    <button
                                        onClick={() => handleAction(item.id, 'ditolak')}
                                        className="bg-rose-600 hover:bg-rose-700 text-white text-xs px-2.5 py-1 rounded font-semibold transition"
                                    >
                                        Tolak Klaim
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </GudangLayout>
    );
}
