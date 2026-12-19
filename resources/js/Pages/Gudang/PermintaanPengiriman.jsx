import React, { useState } from 'react';
import GudangLayout from '@/Layouts/GudangLayout';
import { useForm } from '@inertiajs/react';

export default function PermintaanPengiriman({ permintaanList, stokTersedia }) {
    const [selectedReq, setSelectedReq] = useState(null);

    const shipForm = useForm({
        permintaan_id: '',
        jadwal_pengiriman: '',
        rute_tujuan: '',
        selected_tekstil_ids: [],
    });

    const handleSelectPermintaan = (req) => {
        setSelectedReq(req);
        shipForm.setData({
            permintaan_id: req.id,
            jadwal_pengiriman: '',
            rute_tujuan: `Fasilitas Mitra: ${req.mitra?.name || 'Mitra'}`,
            selected_tekstil_ids: [],
        });
    };

    const handleCheckboxChange = (id) => {
        const current = shipForm.data.selected_tekstil_ids;
        if (current.includes(id)) {
            shipForm.setData('selected_tekstil_ids', current.filter(item => item !== id));
        } else {
            shipForm.setData('selected_tekstil_ids', [...current, id]);
        }
    };

    const handleSubmitShipment = (e) => {
        e.preventDefault();
        shipForm.post('/gudang/pengiriman/organisir', {
            onSuccess: () => {
                setSelectedReq(null);
                shipForm.reset();
            }
        });
    };

    return (
        <GudangLayout>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Organisir Pengiriman & Matching Kebutuhan Mitra (FR-28, FR-29, FR-31)</h1>
                <p className="text-sm text-slate-600">Pencocokan stok tekstil gudang dengan formulir permintaan mitra serta alokasi jadwal pengiriman.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Permintaan Mitra */}
                <div className="bg-white rounded-lg shadow p-5">
                    <h2 className="text-lg font-bold text-slate-800 mb-4">Daftar Formulir Permintaan Mitra</h2>
                    <div className="space-y-3">
                        {permintaanList?.map((req) => (
                            <div key={req.id} className="border rounded p-4 hover:border-amber-400 transition">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <span className="font-bold text-slate-800">{req.kode_permintaan}</span>
                                        <p className="text-xs text-slate-500">Mitra: {req.mitra?.name}</p>
                                    </div>
                                    <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded font-semibold uppercase">
                                        {req.status_permintaan}
                                    </span>
                                </div>
                                <div className="text-xs text-slate-600 mb-3">
                                    Kebutuhan: <span className="font-semibold">{req.kategori_material} ({req.peruntukan})</span> - {req.jumlah_kebutuhan_kg} kg
                                </div>
                                <button
                                    onClick={() => handleSelectPermintaan(req)}
                                    className="bg-slate-800 hover:bg-slate-900 text-white text-xs px-3 py-1.5 rounded transition"
                                >
                                    Organisir & Cocokkan Stok
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Form Organisir Pengiriman */}
                <div className="bg-white rounded-lg shadow p-5">
                    {selectedReq ? (
                        <form onSubmit={handleSubmitShipment} className="space-y-4">
                            <h2 className="text-lg font-bold text-slate-800 border-b pb-2">Organisir Pengiriman: {selectedReq.kode_permintaan}</h2>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Jadwal Pengiriman</label>
                                <input
                                    type="datetime-local"
                                    value={shipForm.data.jadwal_pengiriman}
                                    onChange={(e) => shipForm.setData('jadwal_pengiriman', e.target.value)}
                                    className="w-full border-slate-300 rounded text-sm p-2"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Rute / Alamat Tujuan Mitra</label>
                                <input
                                    type="text"
                                    value={shipForm.data.rute_tujuan}
                                    onChange={(e) => shipForm.setData('rute_tujuan', e.target.value)}
                                    className="w-full border-slate-300 rounded text-sm p-2"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-2">Pilih Item Tekstil Cocok (Matching Inventory)</label>
                                <div className="max-h-48 overflow-y-auto border rounded divide-y">
                                    {stokTersedia?.filter(stok => stok.kategori_material === selectedReq.kategori_material)?.map((stok) => (
                                        <label key={stok.id} className="flex items-center space-x-3 p-2 text-xs hover:bg-slate-50 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={shipForm.data.selected_tekstil_ids.includes(stok.id)}
                                                onChange={() => handleCheckboxChange(stok.id)}
                                            />
                                            <div>
                                                <span className="font-semibold text-slate-800">{stok.kode_batch}</span> ({stok.grade_kualitas}) - {stok.berat_bersih} kg
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={shipForm.processing}
                                className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-2.5 rounded text-sm transition"
                            >
                                Konfirmasi & Jadwalkan Pengiriman
                            </button>
                        </form>
                    ) : (
                        <div className="text-center py-16 text-slate-400 text-sm">
                            Pilih salah satu permintaan di sebelah kiri untuk mencocokkan stok dan mengorganisir pengiriman.
                        </div>
                    )}
                </div>
            </div>
        </GudangLayout>
    );
}
