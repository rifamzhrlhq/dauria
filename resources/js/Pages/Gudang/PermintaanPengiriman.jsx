import React, { useState } from 'react';
import GudangLayout from '@/Layouts/GudangLayout';
import { useForm } from '@inertiajs/react';

export default function PermintaanPengiriman({ permintaanList = [], stokTersedia = [] }) {
    const [selectedReq, setSelectedReq] = useState(null);
    const [chatModal, setChatModal] = useState(false);
    const [phoneModal, setPhoneModal] = useState(false);
    const [chatMessages, setChatMessages] = useState([
        { sender: 'Mitra', text: 'Halo Staf Gudang, kami memerlukan 20kg Katun Grade A untuk penyaluran reuse.', time: '09:15' },
        { sender: 'Staf Gudang', text: 'Siap! Stok Katun Grade A di Rak A-01 tersedia. Kami jadwalkan pengiriman hari ini.', time: '09:20' }
    ]);
    const [newChatText, setNewChatText] = useState('');

    const shipForm = useForm({
        permintaan_id: '',
        jadwal_pengiriman: '',
        rute_tujuan: '',
        catatan_logistik: '',
        selected_tekstil_ids: [],
    });

    const handleSelectPermintaan = (req) => {
        setSelectedReq(req);
        shipForm.setData({
            permintaan_id: req.id,
            jadwal_pengiriman: '',
            rute_tujuan: `Fasilitas Mitra: ${req.mitra?.name || 'PT Tekstil Daur Ulang'}`,
            catatan_logistik: 'Pengiriman armada truk gudang teragregasi.',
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

    const handleSendChat = (e) => {
        e.preventDefault();
        if (!newChatText.trim()) return;

        setChatMessages([...chatMessages, {
            sender: 'Staf Gudang',
            text: newChatText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        setNewChatText('');
    };

    // Filter stock matching selected requirement
    const matchedStock = selectedReq
        ? stokTersedia.filter(stok =>
            stok.kategori_material === selectedReq.kategori_material &&
            stok.peruntukan === selectedReq.peruntukan
          )
        : [];

    const selectedStockObjects = stokTersedia.filter(stok => shipForm.data.selected_tekstil_ids.includes(stok.id));
    const currentSelectedWeight = selectedStockObjects.reduce((acc, curr) => acc + (parseFloat(curr.berat_bersih) || 0), 0);

    return (
        <GudangLayout activeTab="permintaan">
            {/* Header Section */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Permintaan & Matching Tekstil Mitra</h1>
                <p className="text-xs text-slate-500 mt-1">
                    Mengorganisir pengiriman, mencocokkan stok, dan komunikasi Mitra 
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Daftar Permintaan Mitra */}
                <div className="lg:col-span-5 space-y-4">
                    <div className="bg-white rounded-2xl border border-[#E5DFD3] p-4 shadow-sm">
                        <div className="flex justify-between items-center mb-3 pb-2 border-b">
                            <h2 className="font-bold text-sm text-[#1c4532]">Daftar Permintaan Mitra</h2>
                            <span className="bg-[#1c4532]/10 text-[#1c4532] text-[10px] px-2 py-0.5 rounded-full font-bold">
                                {permintaanList.length} Permintaan
                            </span>
                        </div>

                        <div className="space-y-3">
                            {permintaanList.map((req) => {
                                const isSelected = selectedReq?.id === req.id;
                                return (
                                    <div
                                        key={req.id}
                                        className={`rounded-xl border p-3.5 transition-all cursor-pointer ${
                                            isSelected
                                                ? 'border-[#1c4532] bg-[#FAF7F2] ring-2 ring-[#1c4532]/20'
                                                : 'border-[#E5DFD3] hover:border-[#1c4532]/50 bg-white'
                                        }`}
                                        onClick={() => handleSelectPermintaan(req)}
                                    >
                                        <div className="flex justify-between items-start mb-1.5">
                                            <div>
                                                <span className="font-bold text-xs text-[#1c4532]">{req.kode_permintaan}</span>
                                                <div className="text-xs font-semibold text-slate-800">{req.mitra?.name || 'Mitra Daur Ulang'}</div>
                                            </div>
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                                                req.status_permintaan === 'submitted' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                                                req.status_permintaan === 'processing' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                                                'bg-slate-100 text-slate-600'
                                            }`}>
                                                {req.status_permintaan}
                                            </span>
                                        </div>

                                        <div className="text-xs text-slate-600 bg-white/80 p-2 rounded-lg border border-[#E5DFD3] my-2">
                                            <div className="flex justify-between">
                                                <span>Material: <strong className="text-slate-800">{req.kategori_material}</strong></span>
                                                <span className="capitalize text-slate-500">Peruntukan: <strong>{req.peruntukan}</strong></span>
                                            </div>
                                            <div className="text-slate-500 mt-1">
                                                Kebutuhan: <strong className="text-[#1c4532]">{req.jumlah_kebutuhan_kg} kg</strong>
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-center text-[11px] pt-1">
                                            <span className="text-slate-400">Pilih untuk matching stok</span>
                                            <span className="font-bold text-[#1c4532]">Organisir &rarr;</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Right Column: Matching Algorithm & Schedule Delivery */}
                <div className="lg:col-span-7">
                    <div className="bg-white rounded-2xl border border-[#E5DFD3] p-5 shadow-sm">
                        {selectedReq ? (
                            <div>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-3 mb-4 gap-2">
                                    <div>
                                        <h2 className="font-bold text-base text-[#1c4532]">Organisir Pengiriman: {selectedReq.kode_permintaan}</h2>
                                        <p className="text-xs text-slate-500">Mitra: <span className="font-bold text-slate-700">{selectedReq.mitra?.name}</span></p>
                                    </div>

                                    {/* Action buttons for Chat & Phone */}
                                    <div className="flex items-center space-x-2">
                                        <button
                                            type="button"
                                            onClick={() => setChatModal(true)}
                                            className="bg-[#1c4532]/10 hover:bg-[#1c4532]/20 text-[#1c4532] border border-[#1c4532]/30 px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1"
                                        >
                                            <span>💬</span>
                                            <span>Chat Mitra </span>
                                        </button>
                                    </div>
                                </div>

                                {/* Target vs Selected Weight Indicator */}
                                <div className="bg-[#FAF7F2] rounded-xl p-3.5 border border-[#E5DFD3] mb-4 text-xs">
                                    <div className="flex justify-between font-bold mb-1">
                                        <span>Target Kebutuhan: {selectedReq.jumlah_kebutuhan_kg} kg</span>
                                        <span className={currentSelectedWeight >= selectedReq.jumlah_kebutuhan_kg ? 'text-emerald-700 font-extrabold' : 'text-amber-700'}>
                                            Terpilih: {currentSelectedWeight.toFixed(2)} kg
                                        </span>
                                    </div>
                                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                                        <div
                                            className="bg-[#1c4532] h-2 rounded-full transition-all"
                                            style={{ width: `${Math.min(100, (currentSelectedWeight / selectedReq.jumlah_kebutuhan_kg) * 100)}%` }}
                                        ></div>
                                    </div>
                                </div>

                                <form onSubmit={handleSubmitShipment} className="space-y-4 text-xs">
                                    {/* Matching Inventory Selection */}
                                    <div>
                                        <label className="block font-bold text-slate-700 mb-2">
                                            Daftar Stok Cocok di Gudang (Algoritma Matching Material: {selectedReq.kategori_material})
                                        </label>
                                        <div className="max-h-44 overflow-y-auto border border-[#E5DFD3] rounded-xl divide-y divide-slate-100 bg-[#FAF7F2]/40 p-2">
                                            {matchedStock.length > 0 ? (
                                                matchedStock.map((stok) => (
                                                    <label key={stok.id} className="flex items-center space-x-3 p-2.5 hover:bg-white rounded-lg cursor-pointer transition">
                                                        <input
                                                            type="checkbox"
                                                            checked={shipForm.data.selected_tekstil_ids.includes(stok.id)}
                                                            onChange={() => handleCheckboxChange(stok.id)}
                                                            className="rounded border-slate-300 text-[#1c4532] focus:ring-[#1c4532]"
                                                        />
                                                        <div className="flex-1">
                                                            <div className="flex justify-between font-bold text-slate-800">
                                                                <span>{stok.kode_batch} ({stok.grade_kualitas})</span>
                                                                <span className="text-[#1c4532]">{stok.berat_bersih} kg</span>
                                                            </div>
                                                            <div className="text-[11px] text-slate-500">
                                                                Rak: {stok.lokasi_rak_gudang || 'Rak Gudang Utama'} | Item: {stok.jumlah_item || 0} pcs
                                                            </div>
                                                        </div>
                                                    </label>
                                                ))
                                            ) : (
                                                <div className="p-4 text-center text-slate-400">
                                                    Tidak ada stok tersedia yang cocok untuk material ini.
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Dispatch Schedule & Route */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block font-bold text-slate-700 mb-1">Jadwal Pengiriman</label>
                                            <input
                                                type="datetime-local"
                                                value={shipForm.data.jadwal_pengiriman}
                                                onChange={(e) => shipForm.setData('jadwal_pengiriman', e.target.value)}
                                                className="w-full border-slate-300 rounded-xl p-2.5 text-xs focus:ring-[#1c4532]"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block font-bold text-slate-700 mb-1">Rute / Alamat Tujuan Armada</label>
                                            <input
                                                type="text"
                                                value={shipForm.data.rute_tujuan}
                                                onChange={(e) => shipForm.setData('rute_tujuan', e.target.value)}
                                                className="w-full border-slate-300 rounded-xl p-2.5 text-xs focus:ring-[#1c4532]"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block font-bold text-slate-700 mb-1">Catatan Logistik Pengiriman</label>
                                        <textarea
                                            value={shipForm.data.catatan_logistik}
                                            onChange={(e) => shipForm.setData('catatan_logistik', e.target.value)}
                                            className="w-full border-slate-300 rounded-xl p-2 text-xs"
                                            rows="2"
                                        ></textarea>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={shipForm.processing || shipForm.data.selected_tekstil_ids.length === 0}
                                        className="w-full bg-[#1c4532] hover:bg-[#153627] text-white font-bold py-3 rounded-xl text-xs transition shadow-md disabled:opacity-50"
                                    >
                                        Konfirmasi & Jadwalkan Pengiriman Armada
                                    </button>
                                </form>
                            </div>
                        ) : (
                            <div className="text-center py-20 text-slate-400 text-xs">
                                <span className="text-3xl block mb-2">🚚</span>
                                Pilih salah satu formulir permintaan di sebelah kiri untuk mencocokkan stok dan mengorganisir jadwal pengiriman.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Chat Mitra */}
            {chatModal && selectedReq && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-5 border border-[#E5DFD3] flex flex-col h-[480px]">
                        <div className="flex justify-between items-center border-b pb-3">
                            <div>
                                <h3 className="font-bold text-sm text-[#1c4532]">Obrolan Chat: {selectedReq.mitra?.name}</h3>
                                <span className="text-[10px] text-slate-400">Kebutuhan Kode: {selectedReq.kode_permintaan}</span>
                            </div>
                            <button onClick={() => setChatModal(false)} className="text-slate-400 hover:text-slate-600 font-bold text-lg">&times;</button>
                        </div>

                        {/* Chat Messages Log */}
                        <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-[#FAF7F2] rounded-xl my-3 border border-[#E5DFD3] text-xs">
                            {chatMessages.map((msg, idx) => (
                                <div key={idx} className={`flex flex-col ${msg.sender === 'Staf Gudang' ? 'items-end' : 'items-start'}`}>
                                    <div className={`p-2.5 rounded-xl max-w-[80%] ${
                                        msg.sender === 'Staf Gudang'
                                            ? 'bg-[#1c4532] text-white rounded-br-none'
                                            : 'bg-white text-slate-800 border border-[#E5DFD3] rounded-bl-none'
                                    }`}>
                                        <div className="font-bold text-[10px] opacity-80 mb-0.5">{msg.sender}</div>
                                        <div>{msg.text}</div>
                                    </div>
                                    <span className="text-[9px] text-slate-400 mt-1">{msg.time}</span>
                                </div>
                            ))}
                        </div>

                        {/* Chat Input Form */}
                        <form onSubmit={handleSendChat} className="flex space-x-2">
                            <input
                                type="text"
                                placeholder="Ketik pesan ke mitra..."
                                value={newChatText}
                                onChange={(e) => setNewChatText(e.target.value)}
                                className="flex-1 border-slate-300 rounded-xl text-xs p-2.5 focus:ring-[#1c4532]"
                            />
                            <button
                                type="submit"
                                className="bg-[#1c4532] text-white font-bold px-4 rounded-xl text-xs hover:bg-[#153627]"
                            >
                                Kirim
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </GudangLayout>
    );
}
