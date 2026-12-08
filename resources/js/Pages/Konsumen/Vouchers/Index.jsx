import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import KonsumenLayout from '@/Layouts/KonsumenLayout';
import StatusBadge from '@/Components/Dauria/StatusBadge';

export default function VouchersIndex({ vouchers = [], redemptions = [] }) {
    const { props } = usePage();
    const consumer = props.auth?.consumer || props.consumer || {};
    const pointsBalance = Number(consumer.points_balance ?? 0);
    const [activeTab, setActiveTab] = useState('catalog');

    const catalogItems = vouchers?.data || (Array.isArray(vouchers) ? vouchers : []);
    const redemptionItems = redemptions?.data || (Array.isArray(redemptions) ? redemptions : []);

    const handleRedeem = (voucher) => {
        if (
            confirm(
                `Tukarkan ${Number(voucher.points_required).toLocaleString('id-ID')} poin untuk voucher "${voucher.title}"?`
            )
        ) {
            router.post(`/konsumen/vouchers/${voucher.id}/redeem`, {}, { preserveScroll: true });
        }
    };

    return (
        <KonsumenLayout
            title="Tukar Poin & Voucher Mitra"
            subtitle="Gunakan saldo poin hijaumu untuk mendapatkan diskon produk ramah lingkungan dari mitra Dauria."
            actions={
                <div className="rounded-xl border border-dauria-pine/20 bg-white px-4 py-2 text-xs font-semibold text-dauria-pine">
                    Saldo Aktif: <span className="font-bold">{pointsBalance.toLocaleString('id-ID')} pts</span>
                </div>
            }
        >
            <Head title="Katalog Voucher - Dauria" />

            {/* Switch Tab Katalog vs Voucher Saya */}
            <div className="mb-6 flex items-center gap-2 rounded-2xl border border-gray-100 bg-white p-2 shadow-[0_1px_3px_rgba(44,73,55,0.03)] w-fit">
                <button
                    type="button"
                    onClick={() => setActiveTab('catalog')}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                        activeTab === 'catalog'
                            ? 'bg-dauria-pine text-white'
                            : 'text-gray-600 hover:text-dauria-pine'
                    }`}
                >
                    Katalog Tersedia ({catalogItems.length})
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('my_vouchers')}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                        activeTab === 'my_vouchers'
                            ? 'bg-dauria-pine text-white'
                            : 'text-gray-600 hover:text-dauria-pine'
                    }`}
                >
                    Voucher Saya ({redemptionItems.length})
                </button>
            </div>

            {activeTab === 'catalog' ? (
                catalogItems.length > 0 ? (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {catalogItems.map((voucher) => {
                            const cost = Number(voucher.points_required ?? 0);
                            const quota = Number(voucher.stock_quota ?? voucher.quota ?? 0);
                            const canAfford = pointsBalance >= cost;
                            const isAvailable = Boolean(voucher.is_active ?? true) && quota > 0;

                            return (
                                <div
                                    key={voucher.id}
                                    className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_1px_3px_rgba(44,73,55,0.03)]"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="rounded-lg bg-dauria-cream px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-dauria-sage">
                                                {voucher.partner_name}
                                            </span>
                                            <span className="text-[11px] font-medium text-gray-500">
                                                Sisa kuota: {quota}
                                            </span>
                                        </div>

                                        <h3 className="mt-3 text-base font-bold text-dauria-pine">
                                            {voucher.title}
                                        </h3>

                                        <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
                                            {voucher.description || 'Voucher penukaran resmi mitra ekosistem Dauria.'}
                                        </p>
                                    </div>

                                    <div className="mt-5 border-t border-gray-100 pt-4">
                                        <div className="mb-3 flex items-center justify-between text-xs">
                                            <span className="text-gray-500">Nilai Tukar</span>
                                            <span className="text-sm font-bold text-dauria-pine">
                                                {cost.toLocaleString('id-ID')} pts
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            disabled={!isAvailable || !canAfford}
                                            onClick={() => handleRedeem(voucher)}
                                            className="w-full rounded-xl bg-dauria-pine px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#22392B] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
                                        >
                                            {!isAvailable
                                                ? 'Kuota Habis'
                                                : !canAfford
                                                ? `Poin Tidak Cukup (Kurang ${(cost - pointsBalance).toLocaleString('id-ID')} pts)`
                                                : 'Tukarkan Poin Sekarang'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center text-xs text-dauria-sage">
                        Belum ada voucher aktif di katalog saat ini.
                    </div>
                )
            ) : redemptionItems.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {redemptionItems.map((item) => (
                        <div
                            key={item.id}
                            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_1px_3px_rgba(44,73,55,0.03)]"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <span className="text-[11px] font-semibold uppercase text-dauria-sage">
                                        {item.voucher?.partner_name || 'Mitra Dauria'}
                                    </span>
                                    <h3 className="text-sm font-bold text-dauria-pine">
                                        {item.voucher?.title || 'Voucher Reward'}
                                    </h3>
                                </div>
                                <StatusBadge status={item.status || 'active'} />
                            </div>

                            <div className="mt-4 flex items-center justify-between rounded-xl border border-dashed border-dauria-pine/30 bg-dauria-cream/60 px-4 py-2.5">
                                <span className="text-[11px] text-gray-500">Kode Klaim</span>
                                <span className="font-mono text-sm font-bold tracking-wider text-dauria-pine">
                                    {item.voucher_code || item.redemption_code || `VCH-${item.id}`}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center text-xs text-dauria-sage">
                    Kamu belum menukarkan poin dengan voucher apa pun.
                </div>
            )}
        </KonsumenLayout>
    );
}