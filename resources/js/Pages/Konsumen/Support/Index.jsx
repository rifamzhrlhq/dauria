import { Head, useForm } from '@inertiajs/react';
import KonsumenLayout from '@/Layouts/KonsumenLayout';
import StatusBadge from '@/Components/Dauria/StatusBadge';

export default function SupportIndex({ reports = [] }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        category: 'pickup_issue',
        severity: 'low',
        description: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/konsumen/support', {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    const reportItems = reports?.data || (Array.isArray(reports) ? reports : []);

    return (
        <KonsumenLayout
            title="Bantuan & Laporan Kendala"
            subtitle="Sampaikan kendala penjemputan, selisih timbangan, penukaran voucher, atau bug aplikasi."
        >
            <Head title="Bantuan & Kendala - Dauria" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                    onSubmit={handleSubmit}
                    className="h-fit space-y-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] lg:col-span-5"
                >
                    <h2 className="border-b border-gray-100 pb-3 text-sm font-bold text-dauria-pine">
                        Buat Tiket Bantuan Baru
                    </h2>

                    {Object.keys(errors).length > 0 && (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
                            <p className="font-bold">Laporan gagal dikirim:</p>
                            <ul className="mt-1 list-inside list-disc space-y-0.5">
                                {Object.values(errors).map((err, idx) => (
                                    <li key={idx}>{err}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-semibold text-gray-700">Kategori Kendala</label>
                        <select
                            value={data.category}
                            onChange={(e) => setData('category', e.target.value)}
                            className="mt-1.5 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                        >
                            <option value="pickup_issue">Kendala Penjemputan Kurir</option>
                            <option value="points_issue">Poin & Hasil Verifikasi Hub</option>
                            <option value="voucher_issue">Penukaran Kode Voucher</option>
                            <option value="app_bug">Bug / Error Aplikasi</option>
                        </select>
                        {errors.category && (
                            <p className="mt-1 text-xs text-[#8A4F4F]">{errors.category}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-700">Judul Singkat</label>
                        <input
                            type="text"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            placeholder="Contoh: Kurir belum tiba sesuai jadwal pickup"
                            className="mt-1.5 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                            required
                        />
                        {errors.title && <p className="mt-1 text-xs text-[#8A4F4F]">{errors.title}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-700">Detail Kronologi</label>
                        <textarea
                            rows={4}
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            placeholder="Jelaskan detail kendala atau sertakan kode setoran/voucher terkait..."
                            className="mt-1.5 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                            required
                        />
                        {errors.description && (
                            <p className="mt-1 text-xs text-[#8A4F4F]">{errors.description}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-xl bg-dauria-pine px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#22392B] disabled:opacity-50"
                    >
                        {processing ? 'Mengirim Laporan...' : 'Kirim Laporan Kendala'}
                    </button>
                </form>

                {/* Riwayat Tiket Laporan */}
                <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] lg:col-span-7">
                    <h2 className="border-b border-gray-100 pb-3 text-sm font-bold text-dauria-pine">
                        Riwayat Tiket Bantuanmu
                    </h2>

                    {reportItems.length > 0 ? (
                        <div className="mt-4 divide-y divide-gray-100">
                            {reportItems.map((report) => (
                                <div key={report.id} className="py-4 first:pt-2 last:pb-0">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <span className="font-mono text-[11px] font-semibold text-dauria-sage">
                                                {report.ticket_code || `#TKT-${report.id}`}
                                            </span>
                                            <h3 className="text-sm font-bold text-gray-800">{report.title}</h3>
                                        </div>
                                        <StatusBadge status={report.status || 'open'} />
                                    </div>

                                    <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
                                        {report.description}
                                    </p>

                                    {report.admin_notes && (
                                        <div className="mt-3 rounded-xl bg-dauria-cream/60 p-3 text-xs">
                                            <span className="font-bold text-dauria-pine">Tanggapan Tim Dauria: </span>
                                            <span className="text-gray-700">{report.admin_notes}</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="py-12 text-center text-xs text-dauria-sage">
                            Belum ada laporan kendala yang pernah kamu kirimkan.
                        </div>
                    )}
                </section>
            </div>
        </KonsumenLayout>
    );
}