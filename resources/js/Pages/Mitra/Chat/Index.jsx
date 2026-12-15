// resources/js/Pages/Mitra/Chat/Index.jsx
import { Head, useForm } from '@inertiajs/react';
import MitraLayout from '@/Layouts/MitraLayout';

export default function WarehouseChatIndex({ messages = [], requests = [] }) {
    const { data, setData, post, processing, reset } = useForm({
        message: '',
        material_request_id: '',
    });

    const submit = (e) => {
        e.preventDefault();
        if (!data.message.trim()) return;
        post('/mitra/chat', {
            preserveScroll: true,
            onSuccess: () => reset('message'),
        });
    };

    return (
        <MitraLayout
            title="Chat dengan Staf Gudang"
            subtitle="Koordinasikan ketersediaan stok, jadwal pengiriman, dan tindak lanjut permintaan secara langsung."
        >
            <Head title="Chat Gudang - Mitra Dauria" />

            <div className="mx-auto flex h-[72vh] max-w-4xl flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xs">
                {/* Header Ruang Chat */}
                <div className="flex items-center justify-between border-b border-gray-100 bg-dauria-cream/50 px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-dauria-pine text-xs font-bold text-white">
                            SG
                        </div>
                        <div>
                            <h2 className="text-xs font-bold text-dauria-pine">Tim Logistik & Staf Gudang Dauria</h2>
                            <p className="text-[11px] text-dauria-sage">Terhubung langsung dengan pusat sortir & gudang</p>
                        </div>
                    </div>
                </div>

                {/* Daftar Pesan */}
                <div className="flex-1 space-y-4 overflow-y-auto p-6">
                    {messages.length > 0 ? (
                        messages.map((msg) => {
                            const isPartner = msg.sender_role === 'partner';
                            return (
                                <div
                                    key={msg.id}
                                    className={`flex flex-col ${isPartner ? 'items-end' : 'items-start'}`}
                                >
                                    <span className="mb-1 text-[10px] font-medium text-dauria-sage">
                                        {msg.sender_name} • {msg.time}
                                    </span>
                                    <div
                                        className={`max-w-md rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                                            isPartner
                                                ? 'bg-dauria-pine text-white'
                                                : 'border border-gray-100 bg-dauria-cream/65 text-gray-800'
                                        }`}
                                    >
                                        {msg.request_code && (
                                            <span
                                                className={`mb-1.5 inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                                                    isPartner
                                                        ? 'bg-white/15 text-white'
                                                        : 'bg-dauria-pine/10 text-dauria-pine'
                                                }`}
                                            >
                                                Ref: {msg.request_code}
                                            </span>
                                        )}
                                        <p>{msg.message}</p>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="py-16 text-center text-xs text-dauria-sage">
                            Mulai percakapan dengan Staf Gudang untuk menanyakan jadwal pengiriman atau stok tekstil.
                        </div>
                    )}
                </div>

                {/* Form Kirim Pesan */}
                <form onSubmit={submit} className="border-t border-gray-100 bg-gray-50/60 p-4">
                    <div className="mb-2">
                        <select
                            value={data.material_request_id}
                            onChange={(e) => setData('material_request_id', e.target.value)}
                            className="rounded-lg border-gray-200 py-1 text-[11px] text-gray-600 focus:border-dauria-pine focus:ring-dauria-pine"
                        >
                            <option value="">Tautkan Nomor Permintaan (Opsional)</option>
                            {requests.map((r) => (
                                <option key={r.id} value={r.id}>
                                    {r.request_code} — {r.material_needed}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={data.message}
                            onChange={(e) => setData('message', e.target.value)}
                            placeholder="Ketik pesan untuk Staf Gudang..."
                            className="flex-1 rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                        />
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-dauria-pine px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#22392B]"
                        >
                            Kirim
                        </button>
                    </div>
                </form>
            </div>
        </MitraLayout>
    );
}
