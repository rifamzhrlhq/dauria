import React from 'react';
import GudangLayout from '@/Layouts/GudangLayout';

export default function PengelolaanStok({ stokTekstil }) {
    return (
        <GudangLayout>
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Pengelolaan Stok Inventaris Gudang (FR-30, FR-37)</h1>
                    <p className="text-sm text-slate-600">Mengorganisir, memantau, dan mengelola stok tekstil terdata yang dapat diakses Mitra.</p>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-200 text-xs font-bold text-slate-700 uppercase">
                        <tr>
                            <th className="p-3">Kode Batch</th>
                            <th className="p-3">Material</th>
                            <th className="p-3">Grade</th>
                            <th className="p-3">Berat</th>
                            <th className="p-3">Rak</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Keterangan</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {stokTekstil?.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50">
                                <td className="p-3 font-semibold text-slate-800">{item.kode_batch}</td>
                                <td className="p-3">{item.kategori_material} ({item.peruntukan})</td>
                                <td className="p-3">{item.grade_kualitas}</td>
                                <td className="p-3">{item.berat_bersih} kg</td>
                                <td className="p-3">{item.lokasi_rak_gudang || '-'}</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                        item.status_stok === 'tersedia' ? 'bg-emerald-100 text-emerald-800' :
                                        item.status_stok === 'dialokasikan' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                                    }`}>
                                        {item.status_stok}
                                    </span>
                                </td>
                                <td className="p-3 text-xs">{item.keterangan || '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </GudangLayout>
    );
}
