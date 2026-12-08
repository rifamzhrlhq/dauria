import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import StatCard from '@/Components/Dauria/StatCard';
import StatusBadge from '@/Components/Dauria/StatusBadge';

export default function Dashboard({ stats = {}, chartData = [], recentBugs = [] }) {
    const maxWeight = Math.max(...chartData.map((d) => Number(d.total_weight_kg || 0)), 1);

    return (
        <AdminLayout
            title="Ringkasan Sistem Dauria"
            subtitle="Pantau sirkulasi tekstil, pengguna aktif, dan stabilitas operasional platform."
        >
            <Head title="Admin Dashboard - Dauria" />

            {/* Grid 4 Kartu Statistik Utama */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Tekstil Tersalurkan"
                    value={Number(stats.total_weight_kg || 0).toLocaleString('id-ID')}
                    unit="kg"
                    subtitle="Akumulasi seluruh hub terverifikasi"
                    accent="pine"
                    icon={
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                    }
                />

                <StatCard
                    title="Pengguna Aktif"
                    value={Number(stats.active_accounts || 0).toLocaleString('id-ID')}
                    unit="akun"
                    subtitle="Konsumen, kurir, staf hub & mitra"
                    accent="sage"
                    icon={
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                    }
                />

                <StatCard
                    title="Voucher Aktif"
                    value={Number(stats.active_vouchers || 0).toLocaleString('id-ID')}
                    unit="katalog"
                    subtitle="Tersedia untuk ditukar konsumen"
                    accent="pine"
                    icon={
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                        </svg>
                    }
                />

                <StatCard
                    title="Laporan Kendala Terbuka"
                    value={Number(stats.open_bugs || 0).toLocaleString('id-ID')}
                    unit="tiket"
                    subtitle="Membutuhkan peninjauan admin"
                    accent="rose"
                    icon={
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    }
                />
            </div>

            {/* Grid Konten Utama: Grafik Tren & Tiket Kendala */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Panel Kiri: Grafik Tren Sirkulasi Tekstil */}
                <section className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] lg:col-span-7">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-sm font-bold text-dauria-pine">
                                Tren Sirkulasi Tekstil (7 Hari Terakhir)
                            </h2>
                            <p className="mt-0.5 text-xs text-dauria-sage">
                                Volume berat tekstil masuk berdasarkan log harian
                            </p>
                        </div>
                        <span className="rounded-lg bg-dauria-cream px-2.5 py-1 text-xs font-semibold text-dauria-pine">
                            Satuan: kg
                        </span>
                    </div>

                    {chartData.length > 0 ? (
                        <div className="mt-8 grid h-52 grid-cols-7 items-end gap-3 border-b border-gray-100 pb-3">
                            {chartData.map((item, idx) => {
                                const weight = Number(item.total_weight_kg || 0);
                                const heightPct = Math.max(Math.round((weight / maxWeight) * 100), 8);
                                return (
                                    <div key={idx} className="group flex h-full flex-col items-center justify-end gap-2">
                                        <span className="text-[11px] font-semibold text-dauria-pine opacity-80 transition-opacity group-hover:opacity-100">
                                            {weight}
                                        </span>
                                        <div
                                            style={{ height: `${heightPct}%` }}
                                            className="w-full max-w-[36px] rounded-t-xl bg-dauria-pine/85 transition-all group-hover:bg-dauria-pine"
                                        />
                                        <span className="text-[11px] font-medium text-dauria-sage">
                                            {item.date_label || item.recorded_date}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="my-12 rounded-xl border border-dashed border-gray-200 bg-dauria-cream/30 p-8 text-center">
                            <p className="text-xs font-medium text-dauria-sage">
                                Belum ada catatan log sirkulasi harian pada periode ini.
                            </p>
                        </div>
                    )}

                    <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                        <span>Total Poin Terdistribusi: <strong className="text-dauria-pine">{Number(stats.total_points_issued || 0).toLocaleString('id-ID')} pts</strong></span>
                        <Link href="/admin/master-data" className="font-semibold text-dauria-pine hover:underline">
                            Atur Parameter Poin →
                        </Link>
                    </div>
                </section>

                {/* Panel Kanan: Tiket Kendala Terbaru */}
                <section className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] lg:col-span-5">
                    <div>
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-sm font-bold text-dauria-pine">
                                    Laporan Kendala Terbaru
                                </h2>
                                <p className="mt-0.5 text-xs text-dauria-sage">
                                    Tiket berstatus terbuka & sedang ditangani
                                </p>
                            </div>
                            <Link
                                href="/admin/bug-reports"
                                className="text-xs font-semibold text-dauria-pine hover:underline"
                            >
                                Lihat Semua
                            </Link>
                        </div>

                        <div className="mt-5 divide-y divide-gray-100">
                            {recentBugs.length > 0 ? (
                                recentBugs.map((bug) => (
                                    <div key={bug.id} className="py-3.5 first:pt-0 last:pb-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-[11px] font-semibold text-dauria-sage">
                                                {bug.ticket_code}
                                            </span>
                                            <StatusBadge status={bug.severity} />
                                        </div>
                                        <p className="mt-1 line-clamp-1 text-sm font-semibold text-gray-800">
                                            {bug.title}
                                        </p>
                                        <div className="mt-1.5 flex items-center justify-between text-xs text-gray-500">
                                            <span>Pelapor: {bug.reporter?.name || 'Pengguna'}</span>
                                            <StatusBadge status={bug.status} />
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="my-10 rounded-xl border border-dashed border-gray-200 bg-dauria-cream/30 p-6 text-center">
                                    <p className="text-xs font-medium text-dauria-sage">
                                        Tidak ada tiket kendala terbuka saat ini.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mt-5 border-t border-gray-100 pt-4">
                        <Link
                            href="/admin/accounts"
                            className="flex w-full items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-dauria-pine transition-colors hover:bg-dauria-cream/60"
                        >
                            Kelola Akun Pengguna & Mitra
                        </Link>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}