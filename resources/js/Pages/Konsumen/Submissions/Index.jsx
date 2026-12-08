import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import KonsumenLayout from '@/Layouts/KonsumenLayout';
import StatusBadge from '@/Components/Dauria/StatusBadge';
import Pagination from '@/Components/Dauria/Pagination';

const STATUS_TABS = [
    { value: 'all', label: 'Semua Setoran' },
    { value: 'pending', label: 'Menunggu Pickup' },
    { value: 'picked_up', label: 'Dalam Perjalanan' },
    { value: 'sorting', label: 'Proses Sortir' },
    { value: 'verified', label: 'Terverifikasi' },
    { value: 'cancelled', label: 'Dibatalkan' },
];

export default function SubmissionsIndex({ submissions, filters = {} }) {
    const [status, setStatus] = useState(filters.status || 'all');

    const handleFilterStatus = (nextStatus) => {
        setStatus(nextStatus);
        router.get(
            '/konsumen/submissions',
            { status: nextStatus !== 'all' ? nextStatus : undefined },
            { preserveState: true, replace: true }
        );
    };

    const items = submissions?.data || (Array.isArray(submissions) ? submissions : []);

    return (
        <KonsumenLayout
            title="Riwayat & Lacak Setoran"
            subtitle="Pantau seluruh riwayat penjemputan tekstil, berat hasil penimbangan hub, dan perolehan poin."
            actions={
                <Link
                    href="/konsumen/submissions/create"
                    className="rounded-xl bg-dauria-pine px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#22392B]"
                >
                    + Ajukan Setoran Baru
                </Link>
            }
        >
            <Head title="Riwayat Setoran - Dauria" />

            {/* Filter Tab Status */}
            <div className="mb-5 flex flex-wrap items-center gap-1.5 rounded-2xl border border-gray-100 bg-white p-3.5 shadow-[0_1px_3px_rgba(44,73,55,0.03)]">
                {STATUS_TABS.map((tab) => (
                    <button
                        key={tab.value}
                        type="button"
                        onClick={() => handleFilterStatus(tab.value)}
                        className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                            status === tab.value
                                ? 'bg-dauria-pine text-white'
                                : 'bg-dauria-cream/60 text-gray-600 hover:text-dauria-pine'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Daftar Setoran */}
            {items.length > 0 ? (
                <div className="space-y-3">
                    {items.map((item) => {
                        const estKg = Number((item.estimated_weight_grams ?? 0) / 1000).toLocaleString('id-ID', {
                            maximumFractionDigits: 2,
                        });
                        const verKg =
                            item.verified_weight_grams != null
                                ? Number(item.verified_weight_grams / 1000).toLocaleString('id-ID', {
                                      maximumFractionDigits: 2,
                                  })
                                : null;

                        return (
                            <div
                                key={item.id}
                                className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_1px_3px_rgba(44,73,55,0.03)] sm:flex-row sm:items-center"
                            >
                                <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <span className="font-mono text-xs font-bold text-dauria-pine">
                                            {item.submission_code || `#SUB-${item.id}`}
                                        </span>
                                        <StatusBadge status={item.status} />
                                        <span className="rounded-lg bg-dauria-cream px-2 py-0.5 text-[11px] font-medium text-dauria-sage">
                                            {['self_dropoff', 'dropoff'].includes(item.delivery_method)
                                                ? 'Antar ke Hub'
                                                : 'Kurir Pickup'}
                                        </span>
                                    </div>

                                    <div className="text-sm font-semibold text-gray-800">
                                        {item.category?.name || 'Kategori Tekstil'}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                                        <span>Estimasi: {estKg} kg</span>
                                        {verKg && (
                                            <span className="font-semibold text-dauria-pine">
                                                Terverifikasi: {verKg} kg
                                            </span>
                                        )}
                                        {Number(item.points_earned ?? item.points_awarded ?? 0) > 0 && (
                                            <span className="font-bold text-dauria-pine">
                                                +{Number(item.points_earned ?? item.points_awarded).toLocaleString('id-ID')} pts
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 self-end sm:self-center">
                                    <Link
                                        href={`/konsumen/submissions/${item.id}`}
                                        className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-dauria-pine transition hover:border-dauria-pine hover:bg-dauria-cream/40"
                                    >
                                        Lacak Detail →
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center shadow-[0_1px_3px_rgba(44,73,55,0.03)]">
                    <p className="text-xs text-dauria-sage">
                        Belum ada setoran tekstil pada filter status ini.
                    </p>
                    <Link
                        href="/konsumen/submissions/create"
                        className="mt-4 inline-block rounded-xl bg-dauria-pine px-4 py-2 text-xs font-semibold text-white hover:bg-[#22392B]"
                    >
                        + Buat Setoran Sekarang
                    </Link>
                </div>
            )}

            {submissions?.links && <Pagination links={submissions.links} />}
        </KonsumenLayout>
    );
}