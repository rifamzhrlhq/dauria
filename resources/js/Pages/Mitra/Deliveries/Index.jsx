// resources/js/Pages/Mitra/Deliveries/Index.jsx
import { Head, Link } from '@inertiajs/react';
import MitraLayout from '@/Layouts/MitraLayout';
import StatusBadge from '@/Components/Dauria/StatusBadge';
import Pagination from '@/Components/Dauria/Pagination';

export default function DeliveriesIndex({ deliveries }) {
    return (
        <MitraLayout
            title="Periksa Penerimaan & Pembaruan Status"
            subtitle="Verifikasi fisik tekstil yang tiba dari gudang dan perbarui status penerimaan."
        >
            <Head title="Periksa Penerimaan - Mitra Dauria" />

            <div className="space-y-4">
                {deliveries.data.map((del) => (
                    <div
                        key={del.id}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                    >
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-bold text-dauria-pine">
                                    {del.delivery_code}
                                </span>
                                <span className="text-xs text-dauria-sage">
                                    ({del.material_request?.request_code})
                                </span>
                                <StatusBadge
                                    status={del.is_verified ? 'verified' : 'pending'}
                                    label={
                                        del.status === 'verified'
                                            ? 'Terverifikasi Sesuai'
                                            : del.status === 'mismatch'
                                            ? 'Tidak Sesuai (Dikomplain)'
                                            : del.status === 'not_received'
                                            ? 'Tekstil Tidak Diterima'
                                            : 'Menunggu Verifikasi Mitra'
                                    }
                                    color={del.status === 'verified' ? 'emerald' : 'amber'}
                                />
                            </div>
                            <p className="mt-1.5 text-sm font-bold text-gray-800">
                                {del.material_request?.material_needed}
                            </p>
                            <p className="mt-0.5 text-xs text-gray-500">
                                Kurir: {del.courier_name || 'Armada Gudang'} • Rute: {del.route_info || '-'}
                            </p>
                        </div>

                        <Link
                            href={`/mitra/deliveries/${del.id}`}
                            className="rounded-xl bg-dauria-pine px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-[#22392B]"
                        >
                            Verifikasi & Perbarui Status
                        </Link>
                    </div>
                ))}
            </div>

            <Pagination links={deliveries.links} />
        </MitraLayout>
    );
}
