import { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import StatusBadge from '@/Components/Dauria/StatusBadge';

export default function VouchersIndex({ vouchers = [], partners = [] }) {
    const [modalMode, setModalMode] = useState(null);
    const [selectedVoucher, setSelectedVoucher] = useState(null);
    const todayStr = new Date().toISOString().split('T')[0];

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        code: '',
        title: '',
        partner_name: partners[0]?.name ?? '',
        description: '',
        points_required: 500,
        stock_quota: 50,
        valid_from: todayStr,
        valid_until: '',
        is_active: true,
    });

    const openEditModal = (voucher) => {
        clearErrors();
        setSelectedVoucher(voucher);
        setData({
            code: voucher.code ?? '',
            title: voucher.title ?? '',
            partner_name: voucher.partner_name ?? partners[0]?.name ?? '',
            description: voucher.description ?? '',
            points_required: voucher.points_required ?? 500,
            stock_quota: voucher.stock_quota ?? voucher.quota ?? 50,
            valid_from: voucher.valid_from ? voucher.valid_from.split('T')[0] : todayStr,
            valid_until: voucher.valid_until ? voucher.valid_until.split('T')[0] : '',
            is_active: Boolean(voucher.is_active),
        });
        setModalMode('edit');
    };

    const openCreateModal = () => {
        if (partners.length === 0) return;
        clearErrors();
        setSelectedVoucher(null);
        setData({
            code: '',
            title: '',
            partner_name: partners[0]?.name ?? '',
            description: '',
            points_required: 500,
            stock_quota: 50,
            valid_from: todayStr,
            valid_until: '',
            is_active: true,
        });
        setModalMode('create');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (modalMode === 'create') {
            post('/admin/vouchers', {
                preserveScroll: true,
                onSuccess: () => {
                    reset();
                    setModalMode(null);
                },
            });
        } else if (modalMode === 'edit' && selectedVoucher) {
            put(`/admin/vouchers/${selectedVoucher.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    reset();
                    setSelectedVoucher(null);
                    setModalMode(null);
                },
            });
        }
    };

    const handleDelete = (voucher) => {
        if (confirm(`Hapus voucher ${voucher.code} (${voucher.title}) dari katalog?`)) {
            router.delete(`/admin/vouchers/${voucher.id}`, { preserveScroll: true });
        }
    };

    return (
        <AdminLayout
            title="Katalog Voucher Reward"
            subtitle="Kelola penawaran voucher mitra yang dapat ditukarkan menggunakan Dauria Poin."
            actions={
                partners.length > 0 ? (
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="rounded-xl bg-dauria-pine px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#22392B]"
                    >
                        + Terbitkan Voucher
                    </button>
                ) : (
                    <Link
                        href="/admin/accounts"
                        className="rounded-xl border border-dauria-pine bg-dauria-cream px-4 py-2 text-xs font-semibold text-dauria-pine transition-colors hover:bg-dauria-pine hover:text-white"
                    >
                        + Daftarkan Akun Mitra Dulu
                    </Link>
                )
            }
        >
            <Head title="Katalog Voucher - Dauria Admin" />

            {partners.length === 0 && (
                <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#8A4F4F]/25 bg-[#8A4F4F]/10 p-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-xs font-bold text-[#8A4F4F]">
                            Belum ada akun mitra yang terdaftar
                        </p>
                        <p className="mt-0.5 text-xs text-gray-600">
                            Anda wajib menambahkan akun dengan role <strong>Mitra</strong> terlebih dahulu sebelum menerbitkan voucher reward.
                        </p>
                    </div>
                    <Link
                        href="/admin/accounts"
                        className="shrink-0 rounded-xl bg-dauria-pine px-4 py-2 text-center text-xs font-semibold text-white hover:bg-[#22392B]"
                    >
                        Kelola Akun Mitra →
                    </Link>
                </div>
            )}

            {vouchers.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {vouchers.map((voucher) => {
                        const remainingQuota = Number(voucher.stock_quota ?? 0);

                        return (
                            <div
                                key={voucher.id}
                                className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="rounded-lg bg-[#F3F1EA] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-dauria-pine">
                                            {voucher.partner_name || 'Mitra Dauria'}
                                        </span>
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                                voucher.is_active
                                                    ? 'bg-emerald-50 text-emerald-700'
                                                    : 'bg-gray-100 text-gray-500'
                                            }`}
                                        >
                                            {voucher.is_active ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </div>

                                    <div className="mt-3">
                                        <span className="font-mono text-xs font-bold text-dauria-sage">
                                            {voucher.code}
                                        </span>
                                        <h3 className="mt-0.5 text-base font-bold text-dauria-pine">
                                            {voucher.title}
                                        </h3>
                                        {voucher.description && (
                                            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-500">
                                                {voucher.description}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-5 border-t border-gray-100 pt-4">
                                    <div className="flex items-center justify-between text-xs">
                                        <div>
                                            <span className="text-gray-400">Nilai Tukar</span>
                                            <p className="font-bold text-dauria-pine">
                                                {Number(voucher.points_required || 0).toLocaleString('id-ID')} pts
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-gray-400">Sisa Kuota</span>
                                            <p
                                                className={`font-bold ${
                                                    remainingQuota > 0 ? 'text-dauria-pine' : 'text-red-600'
                                                }`}
                                            >
                                                {remainingQuota.toLocaleString('id-ID')}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => openEditModal(voucher)}
                                            className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-dauria-pine transition hover:bg-gray-50"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(voucher)}
                                            className="rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-12 text-center">
                    <p className="text-sm font-semibold text-dauria-pine">Belum ada katalog voucher</p>
                    <p className="mt-1 text-xs text-dauria-sage">
                        {partners.length > 0
                            ? 'Klik tombol "+ Terbitkan Voucher" di pojok kanan atas untuk menambahkan reward baru.'
                            : 'Daftarkan akun mitra terlebih dahulu di menu Manajemen Akun sebelum menerbitkan voucher.'}
                    </p>
                </div>
            )}

            {/* Modal Form Tambah / Edit Voucher */}
            {modalMode && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-2xl border border-gray-100 bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                            <h3 className="text-base font-bold text-dauria-pine">
                                {modalMode === 'create'
                                    ? 'Terbitkan Voucher Baru'
                                    : `Edit Voucher ${selectedVoucher?.code}`}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalMode(null)}
                                className="text-xs font-semibold text-dauria-sage hover:text-dauria-pine"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            {Object.keys(errors).length > 0 && (
                                <div className="rounded-xl border border-[#8A4F4F]/30 bg-[#8A4F4F]/10 p-3 text-xs text-[#8A4F4F]">
                                    <p className="font-bold">Gagal menyimpan perubahan:</p>
                                    <ul className="mt-1 list-disc pl-4">
                                        {Object.values(errors).map((msg, idx) => (
                                            <li key={idx}>{msg}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Kode Voucher</label>
                                    <input
                                        type="text"
                                        value={data.code ?? ''}
                                        onChange={(e) => setData('code', e.target.value.toUpperCase())}
                                        placeholder="DAURIA50K"
                                        className="mt-1 w-full rounded-xl border-gray-200 font-mono text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                        required
                                    />
                                    {errors.code && <p className="mt-1 text-xs text-[#8A4F4F]">{errors.code}</p>}
                                </div>

                                {/* Dropdown Pilih Mitra Terdaftar */}
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Mitra Kerja Sama</label>
                                    <select
                                        value={data.partner_name ?? ''}
                                        onChange={(e) => setData('partner_name', e.target.value)}
                                        className="mt-1 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                        required
                                    >
                                        <option value="" disabled>
                                            -- Pilih Mitra Terdaftar --
                                        </option>
                                        {partners.map((partner) => (
                                            <option key={partner.id} value={partner.name}>
                                                {partner.name}
                                            </option>
                                        ))}
                                        {/* Fallback jika voucher lama memakai nama mitra yang belum ada di list */}
                                        {data.partner_name &&
                                            !partners.some((p) => p.name === data.partner_name) && (
                                                <option value={data.partner_name}>{data.partner_name}</option>
                                            )}
                                    </select>
                                    {errors.partner_name && (
                                        <p className="mt-1 text-xs text-[#8A4F4F]">{errors.partner_name}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700">Judul Penawaran</label>
                                <input
                                    type="text"
                                    value={data.title ?? ''}
                                    onChange={(e) => setData('title', e.target.value)}
                                    placeholder="Potongan Belanja Rp 25.000 Produk Ramah Lingkungan"
                                    className="mt-1 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                    required
                                />
                                {errors.title && <p className="mt-1 text-xs text-[#8A4F4F]">{errors.title}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700">Syarat & Deskripsi</label>
                                <textarea
                                    rows={2}
                                    value={data.description ?? ''}
                                    onChange={(e) => setData('description', e.target.value)}
                                    className="mt-1 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Harga Poin</label>
                                    <input
                                        type="number"
                                        value={data.points_required ?? ''}
                                        onChange={(e) => setData('points_required', e.target.value)}
                                        className="mt-1 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Kuota Stok</label>
                                    <input
                                        type="number"
                                        value={data.stock_quota ?? ''}
                                        onChange={(e) => setData('stock_quota', e.target.value)}
                                        className="mt-1 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Berlaku Mulai</label>
                                    <input
                                        type="date"
                                        value={data.valid_from ?? ''}
                                        onChange={(e) => setData('valid_from', e.target.value)}
                                        className="mt-1 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Berlaku Hingga</label>
                                    <input
                                        type="date"
                                        value={data.valid_until ?? ''}
                                        onChange={(e) => setData('valid_until', e.target.value)}
                                        className="mt-1 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                    />
                                </div>
                            </div>

                            <label className="flex items-center gap-2 text-xs font-medium text-gray-700">
                                <input
                                    type="checkbox"
                                    checked={data.is_active}
                                    onChange={(e) => setData('is_active', e.target.checked)}
                                    className="rounded border-gray-300 text-dauria-pine focus:ring-dauria-pine"
                                />
                                Tampilkan voucher ini di katalog konsumen
                            </label>

                            <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setModalMode(null)}
                                    className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-dauria-pine px-4 py-2 text-xs font-semibold text-white hover:bg-[#22392B] disabled:opacity-50"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan Voucher'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}