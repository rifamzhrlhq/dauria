// resources/js/Pages/Mitra/Requests/Index.jsx
import { Head, Link, router } from '@inertiajs/react';
import MitraLayout from '@/Layouts/MitraLayout';
import StatusBadge from '@/Components/Dauria/StatusBadge';
import Pagination from '@/Components/Dauria/Pagination';

export default function RequestsIndex({ items, activeTab = 'requests' }) {
    const handleCancel = (id) => {
        if (confirm('Batalkan pengajuan ini?')) {
            router.patch(`/mitra/requests/${id}/cancel`);
        }
    };

    return (
        <MitraLayout
            title="Permintaan & Reservasi Tekstil"
            subtitle="Riwayat pengajuan kebutuhan bahan baku reuse/recycle serta antrean reservasi stok."
            actions={
                <Link
                    href="/mitra/requests/create"
                    className="rounded-xl bg-dauria-pine px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#22392B]"
                >
                    + Ajukan Permintaan
                </Link>
            }
        >
            <Head title="Permintaan & Reservasi - Mitra Dauria" />

            {/* Switch Tab */}
            <div className="mb-6 flex gap-2">
                <Link
                    href="/mitra/requests?tab=requests"
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                        activeTab === 'requests'
                            ? 'bg-dauria-pine text-white'
                            : 'border border-gray-200 bg-white text-gray-600 hover:text-dauria-pine'
                    }`}
                >
                    Permintaan Tekstil
                </Link>
                <Link
                    href="/mitra/requests?tab=reservations"
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                        activeTab === 'reservations'
                            ? 'bg-dauria-pine text-white'
                            : 'border border-gray-200 bg-white text-gray-600 hover:text-dauria-pine'
                    }`}
                >
                    Daftar Reservasi (Pre-Order)
                </Link>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xs">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-100 text-left text-xs">
                        <thead className="bg-dauria-cream/60 text-[11px] font-bold uppercase tracking-wider text-dauria-sage">
                            <tr>
                                <th className="px-5 py-3.5">Kode</th>
                                <th className="px-5 py-3.5">Material & Tipe</th>
                                <th className="px-5 py-3.5">Kebutuhan</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {items.data.map((row) => (
                                <tr key={row.id} className="hover:bg-dauria-cream/25">
                                    <td className="px-5 py-4 font-mono font-bold text-dauria-pine">
                                        {row.request_code}
                                        <span className="block font-sans text-[11px] font-normal text-gray-400">
                                            {row.created_at}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4">
                                        <p className="font-semibold text-gray-800">{row.material_needed}</p>
                                        <span className="mt-0.5 inline-block rounded bg-dauria-cream px-1.5 py-0.5 text-[10px] font-bold uppercase text-dauria-pine">
                                            {row.request_type} • {row.category_name}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 font-semibold text-gray-700">
                                        {row.request_type === 'reuse'
                                            ? `${row.requested_quantity} pcs`
                                            : `${row.requested_weight_kg} kg`}
                                    </td>
                                    <td className="px-5 py-4">
                                        <StatusBadge
                                            status={row.status}
                                            label={row.status_label}
                                            color={row.status_color}
                                        />
                                    </td>
                                    <td className="px-5 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            {row.delivery_id && (
                                                <Link
                                                    href={`/mitra/deliveries/${row.delivery_id}`}
                                                    className="rounded-lg bg-dauria-pine px-3 py-1.5 font-semibold text-white"
                                                >
                                                    Periksa Terima
                                                </Link>
                                            )}
                                            {['draft', 'submitted', 'validating', 'matched', 'reserved'].includes(row.status) && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleCancel(row.id)}
                                                    className="rounded-lg border border-dauria-rose/40 px-3 py-1.5 font-semibold text-[#8A4F4F] hover:bg-dauria-blush/30"
                                                >
                                                    Batalkan
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Pagination links={items.links} />
        </MitraLayout>
    );
}
