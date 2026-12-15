// resources/js/Pages/Mitra/Catalog/Show.jsx
import { Head, Link } from '@inertiajs/react';
import MitraLayout from '@/Layouts/MitraLayout';
import StatusBadge from '@/Components/Dauria/StatusBadge';

export default function CatalogShow({ textile, isAvailable }) {
    return (
        <MitraLayout
            title={`Detail Tekstil ${textile.textile_code}`}
            subtitle="Informasi spesifikasi lengkap material, kategori, berat, dan lokasi penyimpanan gudang."
            actions={
                <Link
                    href="/mitra/catalog"
                    className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:border-dauria-pine"
                >
                    ← Kembali ke Ketersediaan
                </Link>
            }
        >
            <Head title={`${textile.material} - Detail Stok`} />

            <div className="mx-auto max-w-3xl rounded-2xl border border-gray-100 bg-white p-6 shadow-xs sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 pb-5">
                    <div>
                        <span className="font-mono text-xs font-bold text-dauria-sage">
                            {textile.textile_code}
                        </span>
                        <h2 className="mt-1 text-xl font-bold text-dauria-pine">
                            {textile.material}
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Kategori: {textile.category?.name || 'Umum'} • Lokasi: {textile.rack_location || 'Gudang Utama'}
                        </p>
                    </div>
                    <StatusBadge
                        status={isAvailable ? 'active' : 'rejected'}
                        label={isAvailable ? 'Stok Tersedia' : 'Stok Kosong (Bisa Reservasi)'}
                        color={isAvailable ? 'emerald' : 'rose'}
                    />
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="rounded-xl bg-dauria-cream/55 p-4">
                        <span className="text-[11px] font-semibold uppercase text-dauria-sage">Tipe Alokasi</span>
                        <p className="mt-1 text-sm font-bold uppercase text-dauria-pine">{textile.allocation_type}</p>
                    </div>
                    <div className="rounded-xl bg-dauria-cream/55 p-4">
                        <span className="text-[11px] font-semibold uppercase text-dauria-sage">Grade Kualitas</span>
                        <p className="mt-1 text-sm font-bold text-dauria-pine">Grade {textile.grade}</p>
                    </div>
                    <div className="rounded-xl bg-dauria-cream/55 p-4">
                        <span className="text-[11px] font-semibold uppercase text-dauria-sage">Jumlah Tersedia</span>
                        <p className="mt-1 text-sm font-bold text-dauria-pine">{textile.available_quantity} pcs</p>
                    </div>
                    <div className="rounded-xl bg-dauria-cream/55 p-4">
                        <span className="text-[11px] font-semibold uppercase text-dauria-sage">Berat Tersedia</span>
                        <p className="mt-1 text-sm font-bold text-dauria-pine">{textile.available_weight_kg} kg</p>
                    </div>
                </div>

                <div className="mt-6">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-dauria-sage">
                        Keterangan & Kondisi Fisik
                    </h3>
                    <p className="mt-2 rounded-xl border border-gray-100 bg-gray-50/70 p-4 text-sm leading-relaxed text-gray-700">
                        {textile.description || 'Tidak ada catatan tambahan untuk item tekstil ini.'}
                    </p>
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
                    <Link
                        href="/mitra/catalog"
                        className="rounded-xl border border-gray-200 px-5 py-2.5 text-center text-xs font-semibold text-gray-700 hover:bg-gray-50"
                    >
                        Kembali
                    </Link>
                    {isAvailable ? (
                        <Link
                            href={`/mitra/requests/create?textile_id=${textile.id}`}
                            className="rounded-xl bg-dauria-pine px-6 py-2.5 text-center text-xs font-semibold text-white hover:bg-[#22392B]"
                        >
                            Ajukan Permintaan Tekstil Ini
                        </Link>
                    ) : (
                        <Link
                            href={`/mitra/requests/create?textile_id=${textile.id}&reserve=1`}
                            className="rounded-xl bg-dauria-rose px-6 py-2.5 text-center text-xs font-semibold text-white hover:opacity-90"
                        >
                            Ajukan Reservasi / Pre-Order
                        </Link>
                    )}
                </div>
            </div>
        </MitraLayout>
    );
}
