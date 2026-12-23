import React, { useState } from 'react';
import GudangLayout from '@/Layouts/GudangLayout';
import { useForm, usePage } from '@inertiajs/react';

export default function PermintaanPengiriman({ permintaanList = [], stokTersedia = [], pesanList = [] }) {
    const { auth } = usePage().props;
    const [selectedReq, setSelectedReq] = useState(null);
    const [activeChatReq, setActiveChatReq] = useState(null);

    const activeChatMessages = (pesanList || []).filter((msg) => {
    const matchByReq =
        msg.material_request_id !== null &&
        msg.material_request_id !== undefined &&
        String(msg.material_request_id) === String(activeChatReq?.id);

    const mitraId = String(activeChatReq?.mitra_id || activeChatReq?.mitra?.id || '');
    const matchByMitraFallback =
        (msg.material_request_id === null || msg.material_request_id === undefined) &&
        String(msg.mitra_id) === mitraId;

    return matchByReq || matchByMitraFallback;
});
    const getKode = (req) => req?.request_code || req?.kode_permintaan || `REQ-${req?.id}`;
    const getStatus = (req) => req?.status || req?.status_permintaan || 'pending';
    const getKategori = (req) =>
        req?.textile_category?.name || req?.category?.name || req?.kategori_material || '-';
    const getPeruntukan = (req) => req?.purpose || req?.peruntukan || '-';
    const getBeratTarget = (req) =>
        req?.requested_weight_kg ?? req?.quantity_kg ?? req?.jumlah_kebutuhan_kg ?? 0;

    const shipForm = useForm({
        permintaan_id: '',
        jadwal_pengiriman: '',
        rute_tujuan: '',
        selected_tekstil_ids: [],
    });

    const chatForm = useForm({
        receiver_id: '',
        permintaan_id: '',
        pesan: '',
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

    const handleOpenChat = (req) => {
        setActiveChatReq(req);
        chatForm.setData({
            receiver_id: req.mitra_id || req.mitra?.id || 2,
            permintaan_id: req.id,
            pesan: '',
        });
    };

    const handleCheckboxChange = (id) => {
        const current = shipForm.data.selected_tekstil_ids;
        if (current.includes(id)) {
            shipForm.setData('selected_tekstil_ids', current.filter((item) => item !== id));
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
            },
        });
    };

    const handleSendChat = (e) => {
        e.preventDefault();
        if (!chatForm.data.pesan.trim()) return;

        chatForm.post('/gudang/chat', {
            preserveScroll: true,
            onSuccess: () => {
                chatForm.reset('pesan');
            },
        });
    };

    const matchedStok = selectedReq
        ? stokTersedia.filter((stok) => {
              if (stok.textile_category_id && selectedReq.textile_category_id) {
                  return Number(stok.textile_category_id) === Number(selectedReq.textile_category_id);
              }
              return stok.kategori_material === selectedReq.kategori_material;
          })
        : [];
    const listStokDitampilkan = matchedStok.length > 0 ? matchedStok : stokTersedia;

    return (
        <GudangLayout activeTab="permintaan">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-[#1c4532]">Organisir Pengiriman & Matching Kebutuhan Mitra</h1>
                <p className="text-sm text-slate-600">
                    Pencocokan stok tekstil gudang dengan formulir permintaan mitra serta penugasan jadwal pengiriman armada.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-[#E5DFD3] shadow-xs p-5">
                    <h2 className="text-lg font-bold text-[#1c4532] mb-4 border-b border-[#E5DFD3] pb-2">
                        Daftar Formulir Permintaan Mitra
                    </h2>
                    <div className="space-y-3">
                        {permintaanList.length > 0 ? (
                            permintaanList.map((req) => (
                                <div
                                    key={req.id}
                                    className="border border-[#E5DFD3] bg-[#FAF7F2]/40 rounded-xl p-4 hover:border-[#1c4532] transition-all"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <span className="font-bold text-slate-800">{getKode(req)}</span>
                                            <p className="text-xs text-slate-500">
                                                Mitra: <span className="font-semibold text-slate-700">{req.mitra?.name || 'Mitra'}</span>
                                            </p>
                                        </div>
                                        <span className="bg-amber-100 text-amber-800 border border-amber-300 text-xs px-2.5 py-0.5 rounded-full font-semibold uppercase">
                                            {getStatus(req)}
                                        </span>
                                    </div>
                                    <div className="text-xs text-slate-600 mb-3 bg-white p-2.5 rounded-lg border border-[#E5DFD3]">
                                        Kebutuhan:{' '}
                                        <span className="font-bold text-[#1c4532]">
                                            {getKategori(req)} ({getPeruntukan(req)})
                                        </span>{' '}
                                        - Target:{' '}
                                        <span className="font-bold text-slate-800">{getBeratTarget(req)} kg</span>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <button
                                            onClick={() => handleSelectPermintaan(req)}
                                            className="bg-[#1c4532] hover:bg-[#1c4532]/90 text-white text-xs px-3.5 py-2 rounded-lg font-semibold transition shadow-xs flex-1"
                                        >
                                            Organisir & Cocokkan Stok
                                        </button>
                                        <button
                                            onClick={() => handleOpenChat(req)}
                                            className="bg-emerald-50 hover:bg-emerald-100 text-[#1c4532] border border-[#1c4532]/30 text-xs px-3 py-2 rounded-lg font-semibold transition flex items-center space-x-1.5"
                                        >
                                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                                                <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z" />
                                            </svg>
                                            <span>Chat Mitra</span>
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-xs text-slate-400 text-center py-6">
                                Belum ada formulir permintaan mitra.
                            </p>
                        )}
                    </div>
                </div>

                {/* Form Organisir Pengiriman */}
                <div className="bg-white rounded-2xl border border-[#E5DFD3] shadow-xs p-5">
                    {selectedReq ? (
                        <form onSubmit={handleSubmitShipment} className="space-y-4">
                            <h2 className="text-lg font-bold text-[#1c4532] border-b border-[#E5DFD3] pb-2">
                                Organisir Pengiriman: {getKode(selectedReq)}
                            </h2>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Jadwal Pengiriman Armada
                                </label>
                                <input
                                    type="datetime-local"
                                    value={shipForm.data.jadwal_pengiriman}
                                    onChange={(e) => shipForm.setData('jadwal_pengiriman', e.target.value)}
                                    className="w-full border-[#E5DFD3] rounded-xl text-sm p-2.5 bg-[#FAF7F2]/30 focus:border-[#1c4532]"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Rute / Alamat Tujuan Mitra
                                </label>
                                <input
                                    type="text"
                                    value={shipForm.data.rute_tujuan}
                                    onChange={(e) => shipForm.setData('rute_tujuan', e.target.value)}
                                    className="w-full border-[#E5DFD3] rounded-xl text-sm p-2.5 bg-[#FAF7F2]/30 focus:border-[#1c4532]"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-2">
                                    Pilih Item Tekstil Cocok (Matching Inventory)
                                </label>
                                <div className="max-h-48 overflow-y-auto border border-[#E5DFD3] rounded-xl divide-y divide-[#E5DFD3]">
                                    {listStokDitampilkan.length > 0 ? (
                                        listStokDitampilkan.map((stok) => (
                                            <label
                                                key={stok.id}
                                                className="flex items-center space-x-3 p-3 text-xs hover:bg-[#FAF7F2] cursor-pointer"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={shipForm.data.selected_tekstil_ids.includes(stok.id)}
                                                    onChange={() => handleCheckboxChange(stok.id)}
                                                    className="rounded text-[#1c4532] focus:ring-[#1c4532]"
                                                />
                                                <div>
                                                    <span className="font-bold text-slate-800">
                                                        {stok.batch_code || stok.kode_batch || `BATCH-${stok.id}`}
                                                    </span>{' '}
                                                    ({stok.quality_grade || stok.grade_kualitas || 'Standard'}) -{' '}
                                                    <span className="font-semibold text-[#1c4532]">
                                                        {stok.weight_kg ?? stok.berat_bersih ?? 0} kg
                                                    </span>
                                                </div>
                                            </label>
                                        ))
                                    ) : (
                                        <p className="p-3 text-xs text-slate-400">
                                            Belum ada stok tekstil tersedia di gudang.
                                        </p>
                                    )}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={shipForm.processing}
                                className="w-full bg-[#1c4532] hover:bg-[#1c4532]/90 text-white font-bold py-3 rounded-xl text-sm transition shadow-sm"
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

            {/* Modal UI Chat Terintegrasi Database */}
            {activeChatReq && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
                    <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full h-[520px] flex flex-col overflow-hidden border border-[#E5DFD3]">
                        <div className="bg-[#1c4532] text-white p-4 flex items-center justify-between shadow-xs">
                            <div className="flex items-center space-x-3">
                                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm text-white">
                                    {activeChatReq.mitra?.name?.charAt(0) || 'M'}
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm tracking-wide leading-tight">
                                        {activeChatReq.mitra?.name || 'Mitra Recycler'}
                                    </h3>
                                    <div className="flex items-center space-x-1.5 text-[11px] text-emerald-200">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                                        <span>Form Permintaan: {getKode(activeChatReq)}</span>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => setActiveChatReq(null)}
                                className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="flex-1 bg-[#FAF7F2] p-4 overflow-y-auto space-y-3.5">
                            {activeChatMessages.length > 0 ? (
                                activeChatMessages.map((msg) => {
                                    const isGudangSender = msg.sender_role === 'staf_gudang';
                                    const formattedTime = new Date(msg.created_at).toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    });

                                    return (
                                        <div
                                            key={msg.id}
                                            className={`flex flex-col ${isGudangSender ? 'items-end' : 'items-start'}`}
                                        >
                                            <div className="text-[10px] text-slate-500 mb-1 px-1 font-semibold">
                                                {isGudangSender ? 'Staf Gudang (Anda)' : msg.sender_name || 'Mitra'}
                                            </div>
                                            <div
                                                className={`max-w-[80%] p-3 text-xs shadow-xs leading-relaxed ${
                                                    isGudangSender
                                                        ? 'bg-[#1c4532] text-white rounded-2xl rounded-tr-none'
                                                        : 'bg-white text-slate-800 border border-[#E5DFD3] rounded-2xl rounded-tl-none'
                                                }`}
                                            >
                                                <p>{msg.message}</p>
                                                <div
                                                    className={`text-[9px] mt-1 text-right font-mono ${
                                                        isGudangSender ? 'text-emerald-200' : 'text-slate-400'
                                                    }`}
                                                >
                                                    {formattedTime}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
                                    <p className="text-xs font-semibold text-slate-600 mb-1">Belum ada percakapan</p>
                                    <p className="text-[11px]">Tulis pesan di bawah untuk menghubungi Mitra.</p>
                                </div>
                            )}
                        </div>

                        <div className="p-3 bg-white border-t border-[#E5DFD3]">
                            <form onSubmit={handleSendChat} className="flex space-x-2">
                                <input
                                    type="text"
                                    value={chatForm.data.pesan}
                                    onChange={(e) => chatForm.setData('pesan', e.target.value)}
                                    placeholder="Ketik pesan logistik ke Mitra..."
                                    className="flex-1 border border-[#E5DFD3] rounded-xl px-3.5 py-2.5 text-xs bg-[#FAF7F2]/30 focus:border-[#1c4532] focus:bg-white focus:outline-none"
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={chatForm.processing}
                                    className="bg-[#1c4532] hover:bg-[#1c4532]/90 text-white text-xs px-4 py-2.5 rounded-xl font-semibold transition-all shadow-xs flex items-center space-x-1.5 shrink-0"
                                >
                                    <span>Kirim</span>
                                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                                        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                                    </svg>
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </GudangLayout>
    );
}