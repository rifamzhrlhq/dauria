// resources/js/Pages/Mitra/Deliveries/Show.jsx
import { Head, Link, useForm } from '@inertiajs/react';
import MitraLayout from '@/Layouts/MitraLayout';
import InputLabel from '@/Components/InputLabel';

export default function DeliveryShow({ delivery }) {
    const req = delivery.material_request || {};

    const { data, setData, patch, processing } = useForm({
        delivery_status: delivery.status === 'not_received' ? 'not_received' : 'received',
        verification_result: delivery.verification_result || 'sesuai',
        verification_notes: delivery.verification_notes || '',
    });

    const submit = (e) => {
        e.preventDefault();
        patch(`/mitra/deliveries/${delivery.id}/verify`);
    };

    return (
        <MitraLayout
            title={`Verifikasi Penerimaan ${delivery.delivery_code}`}
            subtitle="Periksa kesesuaian jumlah/berat dan kondisi fisik tekstil sebelum mengonfirmasi status akhir."
            actions={
                <Link
                    href="/mitra/deliveries"
                    className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700"
                >
                    ← Daftar Pengiriman
                </Link>
            }
        >
            <Head title={`Verifikasi ${delivery.delivery_code}`} />

            <div className="mx-auto max-w-3xl space-y-6">
                {/* Ringkasan Pengiriman */}
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-xs">
                    <h2 className="text-sm font-bold text-dauria-pine">Informasi Pengiriman & Pesanan</h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl bg-dauria-cream/45 p-4 text-xs sm:grid-cols-3">
                        <div>
                            <span className="text-dauria-sage">Material Diminta</span>
                            <p className="mt-0.5 font-bold text-gray-800">{req.material_needed}</p>
                        </div>
                        <div>
                            <span className="text-dauria-sage">Jumlah / Berat</span>
                            <p className="mt-0.5 font-bold text-gray-800">
                                {req.request_type === 'reuse'
                                    ? `${req.requested_quantity} pcs`
                                    : `${req.requested_weight_kg} kg`}
                            </p>
                        </div>
                        <div>
                            <span className="text-dauria-sage">Armada & Rute</span>
                            <p className="mt-0.5 font-bold text-gray-800">{delivery.courier_name}</p>
                        </div>
                    </div>
                </div>

                {/* Form Verifikasi & Pembaruan Status */}
                <form
                    onSubmit={submit}
                    className="space-y-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-xs"
                >
                    <h2 className="text-sm font-bold text-dauria-pine">
                        1. Pembaruan Status Kedatangan Tekstil
                    </h2>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label
                            className={`cursor-pointer rounded-xl border p-4 text-xs transition ${
                                data.delivery_status === 'received'
                                    ? 'border-dauria-pine bg-dauria-cream/60 font-bold text-dauria-pine'
                                    : 'border-gray-200 text-gray-600'
                            }`}
                        >
                            <input
                                type="radio"
                                name="delivery_status"
                                value="received"
                                checked={data.delivery_status === 'received'}
                                onChange={(e) => setData('delivery_status', e.target.value)}
                                className="sr-only"
                            />
                            Tekstil Sudah Diterima (Lanjut Verifikasi Fisik)
                        </label>

                        <label
                            className={`cursor-pointer rounded-xl border p-4 text-xs transition ${
                                data.delivery_status === 'not_received'
                                    ? 'border-dauria-rose bg-dauria-blush/40 font-bold text-[#7D5252]'
                                    : 'border-gray-200 text-gray-600'
                            }`}
                        >
                            <input
                                type="radio"
                                name="delivery_status"
                                value="not_received"
                                checked={data.delivery_status === 'not_received'}
                                onChange={(e) => setData('delivery_status', e.target.value)}
                                className="sr-only"
                            />
                            Tekstil Tidak Diterima (Ajukan Pengaduan)
                        </label>
                    </div>

                    {data.delivery_status === 'received' && (
                        <div className="space-y-3 border-t border-gray-100 pt-4">
                            <h3 className="text-sm font-bold text-dauria-pine">
                                2. Hasil Pemeriksaan Jumlah & Kondisi Tekstil
                            </h3>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                {[
                                    { value: 'sesuai', label: 'Verifikasi Sesuai' },
                                    { value: 'sebagian_sesuai', label: 'Sebagian Tidak Sesuai' },
                                    { value: 'tidak_sesuai', label: 'Tidak Sesuai' },
                                ].map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setData('verification_result', opt.value)}
                                        className={`rounded-xl border py-3 text-xs font-semibold transition ${
                                            data.verification_result === opt.value
                                                ? 'border-dauria-pine bg-dauria-pine text-white'
                                                : 'border-gray-200 bg-white text-gray-700'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div>
                        <InputLabel value="Catatan Pemeriksaan / Keterangan" />
                        <textarea
                            rows={3}
                            value={data.verification_notes}
                            onChange={(e) => setData('verification_notes', e.target.value)}
                            placeholder="Catat kondisi kemasan, selisih berat/jumlah jika ada..."
                            className="mt-1.5 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-dauria-pine px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#22392B]"
                        >
                            Simpan Verifikasi & Perbarui Status
                        </button>
                    </div>
                </form>
            </div>
        </MitraLayout>
    );
}
