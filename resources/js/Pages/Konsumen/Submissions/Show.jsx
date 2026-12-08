import { Head, Link, router } from '@inertiajs/react';
import KonsumenLayout from '@/Layouts/KonsumenLayout';
import StatusBadge from '@/Components/Dauria/StatusBadge';

const TRACKING_STEPS = [
    { key: 'pending', label: 'Pengajuan Diterima', desc: 'Menunggu penugasan kurir atau pengantaran ke hub.' },
    { key: 'picked_up', label: 'Dalam Perjalanan', desc: 'Paket sedang dibawa kurir menuju Sorting Hub Dauria.' },
    { key: 'sorting', label: 'Penimbangan & Sortir', desc: 'Staf hub menimbang berat aktual dan memeriksa kelayakan bahan.' },
    { key: 'verified', label: 'Terverifikasi & Poin Cair', desc: 'Berat terkonfirmasi dan poin hijau telah masuk ke saldomu.' },
];

export default function SubmissionShow({ submission }) {
    const currentStepIndex = TRACKING_STEPS.findIndex((s) => s.key === submission.status);
    const isCancelled = submission.status === 'cancelled';
    const isSelfDropoff = ['self_dropoff', 'dropoff'].includes(submission.delivery_method);

    const handleCancel = () => {
        if (confirm('Batalkan pengajuan setoran tekstil ini?')) {
            router.patch(`/konsumen/submissions/${submission.id}/cancel`);
        }
    };

    const estKg = Number((submission.estimated_weight_grams ?? 0) / 1000).toLocaleString('id-ID', {
        maximumFractionDigits: 2,
    });
    const verKg =
        submission.verified_weight_grams != null
            ? Number(submission.verified_weight_grams / 1000).toLocaleString('id-ID', {
                  maximumFractionDigits: 2,
              })
            : null;
    const pointsEarned = Number(submission.points_earned ?? submission.points_awarded ?? 0);

    return (
        <KonsumenLayout
            title={`Detail Setoran ${submission.submission_code || `#SUB-${submission.id}`}`}
            subtitle="Pantau progres perjalanan paket tekstilmu hingga verifikasi poin di Sorting Hub."
            actions={
                <div className="flex items-center gap-2">
                    {submission.status === 'pending' && (
                        <button
                            type="button"
                            onClick={handleCancel}
                            className="rounded-xl border border-dauria-rose/40 bg-dauria-blush/30 px-3.5 py-2 text-xs font-semibold text-[#8A4F4F] hover:bg-dauria-blush/60"
                        >
                            Batalkan Pengajuan
                        </button>
                    )}
                    <Link
                        href="/konsumen/submissions"
                        className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-600 hover:border-dauria-pine hover:text-dauria-pine"
                    >
                        ← Semua Setoran
                    </Link>
                </div>
            }
        >
            <Head title={`Lacak ${submission.submission_code || 'Setoran'} - Dauria`} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Timeline Status */}
                <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] lg:col-span-7">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                        <h2 className="text-sm font-bold text-dauria-pine">Status Perjalanan Paket</h2>
                        <StatusBadge status={submission.status} />
                    </div>

                    {isCancelled ? (
                        <div className="mt-5 rounded-xl border border-dauria-rose/30 bg-dauria-blush/25 p-4 text-xs text-[#8A4F4F]">
                            Pengajuan setoran ini telah dibatalkan dan tidak diproses lebih lanjut.
                        </div>
                    ) : (
                        <ol className="mt-6 space-y-6 border-l-2 border-dauria-cream pl-5">
                            {TRACKING_STEPS.map((step, idx) => {
                                const isDone = currentStepIndex >= idx;
                                const isCurrent = currentStepIndex === idx;

                                return (
                                    <li key={step.key} className="relative">
                                        <span
                                            className={`absolute -left-[27px] top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 ${
                                                isDone
                                                    ? 'border-dauria-pine bg-dauria-pine'
                                                    : 'border-gray-300 bg-white'
                                            }`}
                                        />
                                        <div className="flex items-center gap-2">
                                            <h3
                                                className={`text-xs font-bold ${
                                                    isDone ? 'text-dauria-pine' : 'text-gray-400'
                                                }`}
                                            >
                                                {step.label}
                                            </h3>
                                            {isCurrent && (
                                                <span className="rounded-full bg-dauria-cream px-2 py-0.5 text-[10px] font-semibold text-dauria-pine">
                                                    Saat Ini
                                                </span>
                                            )}
                                        </div>
                                        <p className="mt-0.5 text-xs text-gray-500">
                                            {step.key === 'pending' && isSelfDropoff
                                                ? 'Menunggu pengantaran mandiri ke Sorting Hub.'
                                                : step.key === 'picked_up' && isSelfDropoff
                                                ? 'Paket sedang diantar mandiri menuju Sorting Hub Dauria.'
                                                : step.desc}
                                        </p>
                                    </li>
                                );
                            })}
                        </ol>
                    )}
                </section>

                {/* Ringkasan Informasi Setoran */}
                <aside className="space-y-4 lg:col-span-5">
                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)]">
                        <h2 className="border-b border-gray-100 pb-3 text-sm font-bold text-dauria-pine">
                            Rincian Paket & Poin
                        </h2>

                        <dl className="mt-4 space-y-3 text-xs">
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Kategori Tekstil</dt>
                                <dd className="font-semibold text-gray-800">
                                    {submission.category?.name || '-'}
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Metode Penyerahan</dt>
                                <dd className="font-semibold text-gray-800">
                                    {isSelfDropoff ? 'Antar ke Sorting Hub' : 'Dijemput Kurir'}
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Perkiraan Berat Awal</dt>
                                <dd className="font-semibold text-gray-800">{estKg} kg</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Berat Aktual Terverifikasi</dt>
                                <dd className="font-bold text-dauria-pine">
                                    {verKg ? `${verKg} kg` : 'Menunggu timbang hub'}
                                </dd>
                            </div>
                            <div className="flex justify-between border-t border-gray-100 pt-3">
                                <dt className="font-semibold text-gray-700">Poin Diperoleh</dt>
                                <dd className="text-sm font-bold text-dauria-pine">
                                    {pointsEarned > 0
                                        ? `+${pointsEarned.toLocaleString('id-ID')} pts`
                                        : 'Menunggu verifikasi'}
                                </dd>
                            </div>
                        </dl>

                        {isSelfDropoff && submission.sorting_hub && (
                            <div className="mt-4 rounded-xl bg-dauria-cream/50 p-3.5 text-xs">
                                <div className="font-semibold text-dauria-pine">Sorting Hub Tujuan</div>
                                <p className="mt-1 font-medium text-gray-800">{submission.sorting_hub.name}</p>
                                {submission.sorting_hub.address && (
                                    <p className="mt-0.5 text-gray-600">{submission.sorting_hub.address}</p>
                                )}
                            </div>
                        )}

                        {submission.pickup_address && (
                            <div className="mt-4 rounded-xl bg-dauria-cream/50 p-3.5 text-xs">
                                <div className="font-semibold text-dauria-pine">Alamat Penjemputan</div>
                                <p className="mt-1 text-gray-600">{submission.pickup_address}</p>
                            </div>
                        )}

                        {submission.notes && (
                            <div className="mt-3 rounded-xl border border-gray-100 p-3.5 text-xs">
                                <div className="font-semibold text-gray-700">Catatan</div>
                                <p className="mt-1 text-gray-500">{submission.notes}</p>
                            </div>
                        )}
                    </div>
                </aside>
            </div>
        </KonsumenLayout>
    );
}