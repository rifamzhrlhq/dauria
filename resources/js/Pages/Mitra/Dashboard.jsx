import { Head, Link } from '@inertiajs/react';
import MitraLayout from '@/Layouts/MitraLayout';
import StatCard from '@/Components/Dauria/StatCard';
import StatusBadge from '@/Components/Dauria/StatusBadge';

export default function Dashboard({
    mitra = {},
    stats = {},
    activeRequests = [],
    reservations = [],
    availableTextiles = [],
}) {
    return (
        <MitraLayout
            title={`Halo, ${mitra.name || 'Mitra Dauria'}`}
            subtitle="Kelola kebutuhan pasokan tekstil reuse & recycle, pantau pengiriman, dan verifikasi penerimaan."
            actions={
                <Link
                    href="/mitra/requests/create"
                    className="rounded-xl bg-dauria-pine px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#22392B]"
                >
                    + Ajukan Permintaan
                </Link>
            }
        >
            <Head title="Dashboard Mitra - Dauria" />

            {/* 1. Tiga Kartu Statistik Utama (Sesuai Wireframe Atas) */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatCard
                    title="Permintaan Aktif"
                    value={`${stats.active_requests ?? 0} pengajuan`}
                    subtitle="Menunggu validasi & proses gudang"
                    accent="pine"
                    icon={
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    }
                />
                <StatCard
                    title="Dalam Pengiriman"
                    value={`${stats.in_transit ?? 0} paket`}
                    subtitle="Dalam perjalanan / siap diverifikasi"
                    accent="sage"
                    icon={
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                        </svg>
                    }
                />
                <StatCard
                    title="Total Diterima"
                    value={`${Number(stats.total_received_weight ?? 0).toLocaleString('id-ID')} kg`}
                    unit={`/ ${Number(stats.total_received_qty ?? 0).toLocaleString('id-ID')} pcs`}
                    subtitle="Pasokan tekstil terverifikasi sesuai"
                    accent="rose"
                    icon={
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    }
                />
            </div>

            {/* 2. Bagian Tengah: Permintaan Aktif (Kiri) & Ringkasan Reservasi (Kanan) */}
            <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Permintaan Aktif */}
                <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] lg:col-span-7">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                        <div>
                            <h2 className="text-sm font-bold text-dauria-pine">Permintaan Aktif</h2>
                            <p className="mt-0.5 text-xs text-dauria-sage">
                                Status pemrosesan & pengiriman kebutuhan tekstil Anda
                            </p>
                        </div>
                        <Link
                            href="/mitra/requests"
                            className="text-xs font-semibold text-dauria-pine hover:underline"
                        >
                            Semua Permintaan →
                        </Link>
                    </div>

                    {activeRequests.length > 0 ? (
                        <div className="mt-4 divide-y divide-gray-100">
                            {activeRequests.map((req) => (
                                <div
                                    key={req.id}
                                    className="flex flex-col justify-between gap-3 py-3.5 first:pt-2 last:pb-0 sm:flex-row sm:items-center"
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono text-xs font-bold text-dauria-pine">
                                                {req.request_code}
                                            </span>
                                            <span className="rounded-md bg-dauria-cream px-2 py-0.5 text-[10px] font-bold uppercase text-dauria-pine">
                                                {req.request_type}
                                            </span>
                                            <StatusBadge
                                                status={req.status}
                                                label={req.status_label}
                                                color={req.status_color}
                                            />
                                        </div>
                                        <p className="mt-1 text-xs font-medium text-gray-800">
                                            {req.material_needed}{' '}
                                            <span className="text-gray-500">
                                                •{' '}
                                                {req.request_type === 'reuse'
                                                    ? `${req.requested_quantity} pcs (${req.category_name})`
                                                    : `${req.requested_weight_kg} kg`}
                                            </span>
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {req.delivery_id ? (
                                            <Link
                                                href={`/mitra/deliveries/${req.delivery_id}`}
                                                className="rounded-lg bg-dauria-pine px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#22392B]"
                                            >
                                                Verifikasi Terima
                                            </Link>
                                        ) : (
                                            <Link
                                                href="/mitra/requests"
                                                className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:border-dauria-pine hover:text-dauria-pine"
                                            >
                                                Pantau
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="py-10 text-center">
                            <p className="text-xs text-dauria-sage">Belum ada permintaan aktif saat ini.</p>
                            <Link
                                href="/mitra/requests/create"
                                className="mt-3 inline-block rounded-xl bg-dauria-cream px-4 py-2 text-xs font-semibold text-dauria-pine"
                            >
                                Buat Permintaan Baru
                            </Link>
                        </div>
                    )}
                </section>

                {/* Ringkasan Reservasi */}
                <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] lg:col-span-5">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                        <div>
                            <h2 className="text-sm font-bold text-dauria-pine">Ringkasan Reservasi</h2>
                            <p className="mt-0.5 text-xs text-dauria-sage">
                                Antrean pre-order saat stok gudang kosong
                            </p>
                        </div>
                        <Link
                            href="/mitra/requests?tab=reservations"
                            className="text-xs font-semibold text-dauria-pine hover:underline"
                        >
                            Kelola →
                        </Link>
                    </div>

                    {reservations.length > 0 ? (
                        <div className="mt-4 space-y-3">
                            {reservations.map((res) => (
                                <div
                                    key={res.id}
                                    className="rounded-xl border border-gray-100 bg-dauria-cream/40 p-3.5"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono text-xs font-bold text-dauria-pine">
                                            {res.request_code}
                                        </span>
                                        <StatusBadge
                                            status={res.status}
                                            label={res.status_label}
                                            color={res.status_color}
                                        />
                                    </div>
                                    <p className="mt-1.5 text-xs font-semibold text-gray-800">
                                        {res.material_needed}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-dauria-sage">
                                        Target:{' '}
                                        {res.request_type === 'reuse'
                                            ? `${res.requested_quantity} pcs`
                                            : `${res.requested_weight_kg} kg`}{' '}
                                        {res.needed_date ? `• Butuh ${res.needed_date}` : ''}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="py-10 text-center">
                            <p className="text-xs text-dauria-sage">Tidak ada antrean reservasi aktif.</p>
                            <Link
                                href="/mitra/requests/create?reserve=1"
                                className="mt-3 inline-block rounded-xl border border-dauria-pine/20 bg-dauria-cream/60 px-3.5 py-2 text-xs font-semibold text-dauria-pine"
                            >
                                + Ajukan Reservasi Stok
                            </Link>
                        </div>
                    )}
                </section>
            </div>

            {/* 3. Bagian Bawah: Stok Tersedia di Gudang (Sesuai Wireframe Bawah) */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)]">
                <div className="flex flex-col justify-between gap-2 border-b border-gray-100 pb-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-sm font-bold text-dauria-pine">Stok Tersedia di Gudang</h2>
                        <p className="mt-0.5 text-xs text-dauria-sage">
                            Pasokan tekstil terverifikasi yang siap dialokasikan untuk kebutuhan Reuse maupun Recycle
                        </p>
                    </div>
                    <Link
                        href="/mitra/catalog"
                        className="text-xs font-semibold text-dauria-pine hover:underline"
                    >
                        Cek Seluruh Ketersediaan Stok →
                    </Link>
                </div>

                {availableTextiles.length > 0 ? (
                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {availableTextiles.map((item) => (
                            <div
                                key={item.id}
                                className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-dauria-cream/30 p-4 transition hover:border-dauria-pine/30"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="rounded-md bg-dauria-pine/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-dauria-pine">
                                            {item.allocation_type} • Grade {item.grade}
                                        </span>
                                        <span className="font-mono text-[11px] text-dauria-sage">
                                            {item.textile_code}
                                        </span>
                                    </div>

                                    <h3 className="mt-2.5 text-sm font-bold text-gray-800">
                                        {item.material}
                                    </h3>
                                    <p className="text-xs text-dauria-sage">
                                        {item.category?.name || 'Kategori Umum'}
                                    </p>

                                    <div className="mt-3 rounded-xl bg-white px-3 py-2 text-xs">
                                        <span className="text-gray-500">Tersedia: </span>
                                        <span className="font-bold text-dauria-pine">
                                            {item.allocation_type === 'reuse'
                                                ? `${item.available_quantity} pcs (${item.available_weight_kg} kg)`
                                                : `${item.available_weight_kg} kg`}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center gap-2">
                                    <Link
                                        href={`/mitra/catalog/${item.id}`}
                                        className="flex-1 rounded-xl border border-gray-200 bg-white py-2 text-center text-xs font-semibold text-gray-700 transition hover:border-dauria-pine hover:text-dauria-pine"
                                    >
                                        Lihat Detail
                                    </Link>
                                    <Link
                                        href={`/mitra/requests/create?textile_id=${item.id}`}
                                        className="flex-1 rounded-xl bg-dauria-pine py-2 text-center text-xs font-semibold text-white transition hover:bg-[#22392B]"
                                    >
                                        Ajukan
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="py-10 text-center text-xs text-dauria-sage">
                        Belum ada stok tersedia di gudang. Anda tetap dapat mengajukan reservasi kebutuhan tekstil.
                    </div>
                )}
            </section>
        </MitraLayout>
    );
}
