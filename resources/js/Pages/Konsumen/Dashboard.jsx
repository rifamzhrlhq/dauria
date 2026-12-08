import { Head, Link } from '@inertiajs/react';
import KonsumenLayout from '@/Layouts/KonsumenLayout';
import StatCard from '@/Components/Dauria/StatCard';
import StatusBadge from '@/Components/Dauria/StatusBadge';

export default function Dashboard({
    consumer = {},
    stats = {},
    recentSubmissions = [],
    featuredVouchers = [],
}) {
    const pointsBalance = Number(stats.points_balance ?? consumer.points_balance ?? 0);
    const totalWeightKg = Number(
        stats.total_weight_kg ??
            (stats.total_weight_grams != null ? stats.total_weight_grams / 1000 : 0)
    );
    const activeCount = Number(stats.active_submissions ?? 0);
    const completedCount = Number(stats.completed_submissions ?? 0);

    return (
        <KonsumenLayout
            title={`Halo, ${consumer.name || 'Sahabat Dauria'}`}
            subtitle="Pantau dampak daur ulang tekstilmu, lacak penjemputan, dan tukarkan poin hijau."
            actions={
                <Link
                    href="/konsumen/submissions/create"
                    className="rounded-xl bg-dauria-pine px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#22392B]"
                >
                    + Setor Tekstil Sekarang
                </Link>
            }
        >
            <Head title="Beranda Konsumen - Dauria" />

            {/* Banner Ringkasan Poin & Aksi Cepat */}
            <div className="mb-6 rounded-2xl border border-dauria-pine/10 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)]">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                    <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-dauria-cream px-3 py-1 text-[11px] font-semibold text-dauria-pine">
                            <span className="h-1.5 w-1.5 rounded-full bg-dauria-pine" />
                            Saldo Poin Hijau Tersedia
                        </span>
                        <div className="mt-2.5 flex items-baseline gap-2">
                            <span className="text-3xl font-bold tracking-tight text-dauria-pine">
                                {pointsBalance.toLocaleString('id-ID')}
                            </span>
                            <span className="text-xs font-semibold uppercase tracking-wider text-dauria-sage">
                                Poin Dauria
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                            Kumpulkan lebih banyak poin dari pakaian bekas layak pakai maupun kain sisa untuk ditukar dengan voucher mitra.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href="/konsumen/vouchers"
                            className="rounded-xl border border-dauria-pine/20 bg-dauria-cream/70 px-4 py-2.5 text-xs font-semibold text-dauria-pine transition hover:bg-dauria-cream"
                        >
                            Jelajahi Katalog Voucher
                        </Link>
                        <Link
                            href="/konsumen/submissions"
                            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 transition hover:border-dauria-pine hover:text-dauria-pine"
                        >
                            Lacak Setoran
                        </Link>
                    </div>
                </div>
            </div>

            {/* 3 Kartu Statistik Utama */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatCard
                    title="Total Tekstil Terselamatkan"
                    value={`${totalWeightKg.toLocaleString('id-ID', { maximumFractionDigits: 2 })} kg`}
                    subtitle="Akumulasi setoran terverifikasi"
                    icon={
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                    }
                />
                <StatCard
                    title="Setoran Sedang Diproses"
                    value={`${activeCount} paket`}
                    subtitle="Menunggu kurir / verifikasi hub"
                    icon={
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    }
                />
                <StatCard
                    title="Setoran Selesai"
                    value={`${completedCount} kali`}
                    subtitle="Berhasil diverifikasi & cair poin"
                    icon={
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    }
                />
            </div>

            {/* Grid 2 Kolom: Aktivitas Setoran Terakhir & Rekomendasi Voucher */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Setoran Terbaru */}
                <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] lg:col-span-7">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                        <div>
                            <h2 className="text-sm font-bold text-dauria-pine">Setoran Tekstil Terbaru</h2>
                            <p className="mt-0.5 text-xs text-dauria-sage">
                                Pantau status penjemputan dan hasil penimbangan hub
                            </p>
                        </div>
                        <Link
                            href="/konsumen/submissions"
                            className="text-xs font-semibold text-dauria-pine hover:underline"
                        >
                            Lihat Semua →
                        </Link>
                    </div>

                    {recentSubmissions.length > 0 ? (
                        <div className="mt-4 divide-y divide-gray-100">
                            {recentSubmissions.map((item) => {
                                const weightKg = Number(
                                    (item.verified_weight_grams ?? item.estimated_weight_grams ?? 0) / 1000
                                ).toLocaleString('id-ID', { maximumFractionDigits: 2 });

                                return (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between gap-4 py-3.5 first:pt-2 last:pb-0"
                                    >
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-xs font-bold text-dauria-pine">
                                                    {item.submission_code || `#SUB-${item.id}`}
                                                </span>
                                                <StatusBadge status={item.status} />
                                            </div>
                                            <p className="mt-1 text-xs text-gray-600">
                                                {item.category?.name || 'Campuran Tekstil'} •{' '}
                                                <span className="font-medium">{weightKg} kg</span>
                                            </p>
                                        </div>

                                        <Link
                                            href={`/konsumen/submissions/${item.id}`}
                                            className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:border-dauria-pine hover:text-dauria-pine"
                                        >
                                            Detail
                                        </Link>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="py-10 text-center">
                            <p className="text-xs text-dauria-sage">
                                Belum ada riwayat setoran tekstil.
                            </p>
                            <Link
                                href="/konsumen/submissions/create"
                                className="mt-3 inline-block rounded-xl bg-dauria-cream px-4 py-2 text-xs font-semibold text-dauria-pine hover:bg-dauria-sage/20"
                            >
                                Buat Setoran Pertama
                            </Link>
                        </div>
                    )}
                </section>

                {/* Voucher Pilihan */}
                <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] lg:col-span-5">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                        <div>
                            <h2 className="text-sm font-bold text-dauria-pine">Voucher Mitra Pilihan</h2>
                            <p className="mt-0.5 text-xs text-dauria-sage">
                                Tukar poinmu dengan penawaran ramah lingkungan
                            </p>
                        </div>
                        <Link
                            href="/konsumen/vouchers"
                            className="text-xs font-semibold text-dauria-pine hover:underline"
                        >
                            Katalog →
                        </Link>
                    </div>

                    {featuredVouchers.length > 0 ? (
                        <div className="mt-4 space-y-3">
                            {featuredVouchers.map((voucher) => (
                                <div
                                    key={voucher.id}
                                    className="rounded-xl border border-gray-100 bg-dauria-cream/35 p-3.5"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <span className="text-[11px] font-semibold uppercase tracking-wide text-dauria-sage">
                                                {voucher.partner_name}
                                            </span>
                                            <h3 className="text-xs font-bold text-gray-800">
                                                {voucher.title}
                                            </h3>
                                        </div>
                                        <span className="shrink-0 rounded-lg bg-dauria-blush/50 px-2.5 py-1 text-xs font-bold text-dauria-pine">
                                            {Number(voucher.points_required).toLocaleString('id-ID')} pts
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="py-10 text-center text-xs text-dauria-sage">
                            Lihat seluruh voucher tersedia di menu Tukar Voucher.
                        </div>
                    )}
                </section>
            </div>
        </KonsumenLayout>
    );
}