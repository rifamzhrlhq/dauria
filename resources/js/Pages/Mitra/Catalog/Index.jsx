// resources/js/Pages/Mitra/Catalog/Index.jsx
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import MitraLayout from '@/Layouts/MitraLayout';
import StatusBadge from '@/Components/Dauria/StatusBadge';
import Pagination from '@/Components/Dauria/Pagination';

export default function CatalogIndex({ textiles, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [type, setType] = useState(filters.type || 'all');
    const [status, setStatus] = useState(filters.status || 'all');

    const handleFilter = (e) => {
        e.preventDefault();
        router.get('/mitra/catalog', { search, type, status }, { preserveState: true });
    };

    return (
        <MitraLayout
            title="Pengecekan Ketersediaan Stok"
            subtitle="Periksa pasokan tekstil terverifikasi di gudang sebelum mengajukan permintaan atau reservasi."
            actions={
                <Link
                    href="/mitra/requests/create?reserve=1"
                    className="rounded-xl border border-dauria-pine/25 bg-dauria-cream px-4 py-2 text-xs font-semibold text-dauria-pine hover:bg-dauria-blush/40"
                >
                    + Reservasi Stok Kosong
                </Link>
            }
        >
            <Head title="Ketersediaan Stok - Mitra Dauria" />

            {/* Filter Bar Responsif */}
            <form
                onSubmit={handleFilter}
                className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-12"
            >
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari material (misal: Katun, Denim, Perca)..."
                    className="rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine lg:col-span-5"
                />
                <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine lg:col-span-3"
                >
                    <option value="all">Semua Alokasi (Reuse & Recycle)</option>
                    <option value="reuse">Reuse (Layak Pakai / Thrift)</option>
                    <option value="recycle">Recycle (Bahan Daur Ulang)</option>
                </select>
                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine lg:col-span-2"
                >
                    <option value="all">Semua Status</option>
                    <option value="available">Tersedia</option>
                    <option value="limited">Terbatas</option>
                    <option value="out_of_stock">Belum Tersedia</option>
                </select>
                <button
                    type="submit"
                    className="rounded-xl bg-dauria-pine px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#22392B] lg:col-span-2"
                >
                    Filter Stok
                </button>
            </form>

            {/* Grid Katalog Stok */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {textiles.data.map((item) => {
                    const outOfStock = item.availability_status === 'out_of_stock';
                    return (
                        <div
                            key={item.id}
                            className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_1px_3px_rgba(44,73,55,0.03)]"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-xs font-bold text-dauria-sage">
                                        {item.textile_code}
                                    </span>
                                    <StatusBadge
                                        status={outOfStock ? 'rejected' : 'active'}
                                        label={outOfStock ? 'Belum Tersedia' : 'Stok Tersedia'}
                                        color={outOfStock ? 'rose' : 'emerald'}
                                    />
                                </div>

                                <h3 className="mt-2.5 text-base font-bold text-dauria-pine">
                                    {item.material}
                                </h3>
                                <p className="text-xs text-gray-500">
                                    {item.category?.name} • Tipe{' '}
                                    <span className="font-semibold uppercase">{item.allocation_type}</span> • Grade {item.grade}
                                </p>

                                <p className="mt-3 line-clamp-2 text-xs text-gray-600">
                                    {item.description || 'Tekstil telah melalui penyortiran kualitas di hub.'}
                                </p>

                                <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-dauria-cream/50 p-3 text-xs">
                                    <div>
                                        <span className="block text-[11px] text-dauria-sage">Jumlah Unit</span>
                                        <span className="font-bold text-gray-800">{item.available_quantity} pcs</span>
                                    </div>
                                    <div>
                                        <span className="block text-[11px] text-dauria-sage">Total Berat</span>
                                        <span className="font-bold text-gray-800">{item.available_weight_kg} kg</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-5 flex items-center gap-2.5">
                                <Link
                                    href={`/mitra/catalog/${item.id}`}
                                    className="flex-1 rounded-xl border border-gray-200 py-2.5 text-center text-xs font-semibold text-gray-700 hover:border-dauria-pine hover:text-dauria-pine"
                                >
                                    Lihat Detail
                                </Link>
                                {outOfStock ? (
                                    <Link
                                        href={`/mitra/requests/create?textile_id=${item.id}&reserve=1`}
                                        className="flex-1 rounded-xl bg-dauria-rose px-3 py-2.5 text-center text-xs font-semibold text-white hover:opacity-90"
                                    >
                                        Reservasi
                                    </Link>
                                ) : (
                                    <Link
                                        href={`/mitra/requests/create?textile_id=${item.id}`}
                                        className="flex-1 rounded-xl bg-dauria-pine px-3 py-2.5 text-center text-xs font-semibold text-white hover:bg-[#22392B]"
                                    >
                                        Ajukan
                                    </Link>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <Pagination links={textiles.links} />
        </MitraLayout>
    );
}
