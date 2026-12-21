import { Head, useForm } from '@inertiajs/react';
import MitraLayout from '@/Layouts/MitraLayout';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import StatusBadge from '@/Components/Dauria/StatusBadge';
import Pagination from '@/Components/Dauria/Pagination';

export default function ComplaintsIndex({
    complaints,
    categories = [],
    requests = [],
    deliveries = [],
    prefill = {},
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        textile_delivery_id: prefill.delivery_id || '',
        material_request_id: '',
        category: prefill.category || 'quantity_mismatch',
        description: '',
        evidence: null,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/mitra/complaints', {
            forceFormData: true,
            onSuccess: () => reset('description', 'evidence'),
        });
    };

    return (
        <MitraLayout
            title="Pengaduan & Klaim Ketidaksesuaian"
            subtitle="Laporkan kendala pengiriman, selisih jumlah/berat, atau kondisi tekstil dengan bukti pendukung."
        >
            <Head title="Pengaduan Mitra - Dauria" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Form Pengaduan */}
                <form
                    onSubmit={submit}
                    className="space-y-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-xs lg:col-span-5"
                >
                    <h2 className="border-b border-gray-100 pb-3 text-sm font-bold text-dauria-pine">
                        Formulir Pengaduan Baru
                    </h2>

                    <div>
                        <InputLabel value="Data Pengiriman Terkait" />
                        <select
                            value={data.textile_delivery_id}
                            onChange={(e) => setData('textile_delivery_id', e.target.value)}
                            className="mt-1 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                        >
                            <option value="">-- Pilih Kode Pengiriman (Opsional) --</option>
                            {deliveries.map((d) => (
                                <option key={d.id} value={d.id}>
                                    {d.delivery_code}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <InputLabel value="Atau Kode Permintaan Terkait" />
                        <select
                            value={data.material_request_id}
                            onChange={(e) => setData('material_request_id', e.target.value)}
                            className="mt-1 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                        >
                            <option value="">-- Pilih Kode Permintaan (Opsional) --</option>
                            {requests.map((r) => (
                                <option key={r.id} value={r.id}>
                                    {r.request_code} - {r.material_needed}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <InputLabel value="Kategori Permasalahan *" />
                        <select
                            value={data.category}
                            onChange={(e) => setData('category', e.target.value)}
                            className="mt-1 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                        >
                            {categories.map((cat) => (
                                <option key={cat.value} value={cat.value}>
                                    {cat.label}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.category} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel value="Penjelasan Detail Masalah *" />
                        <textarea
                            rows={4}
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            placeholder="Jelaskan ketidaksesuaian yang ditemukan secara rinci..."
                            className="mt-1 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                        />
                        <InputError message={errors.description} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel value="Lampirkan Bukti Foto (JPG/PNG, maks 4MB)" />
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setData('evidence', e.target.files[0])}
                            className="mt-1 block w-full text-xs text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-dauria-cream file:px-3 file:py-2 file:text-xs file:font-semibold file:text-dauria-pine"
                        />
                        <InputError message={errors.evidence} className="mt-1" />
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-xl bg-dauria-pine py-2.5 text-xs font-semibold text-white hover:bg-[#22392B]"
                    >
                        Kirim Pengaduan Resmi
                    </button>
                </form>

                {/* Daftar Riwayat Pengaduan */}
                <div className="space-y-4 lg:col-span-7">
                    {complaints.data.length > 0 ? (
                        complaints.data.map((item) => (
                            <div
                                key={item.id}
                                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-xs font-bold text-dauria-pine">
                                        {item.complaint_code}
                                    </span>
                                    <StatusBadge
                                        status={item.status === 'approved' ? 'resolved' : item.status === 'rejected' ? 'rejected' : 'pending'}
                                        label={
                                            item.status === 'approved'
                                                ? 'Diverifikasi Gudang'
                                                : item.status === 'rejected'
                                                ? 'Ditolak'
                                                : 'Menunggu Tinjauan Gudang'
                                        }
                                    />
                                </div>
                                <p className="mt-1.5 text-xs font-bold text-gray-800">
                                    {item.category_label}
                                </p>
                                <p className="mt-1 text-xs text-gray-600">{item.description}</p>
                                {item.staf_gudang_response && (
                                    <div className="mt-3 rounded-xl bg-dauria-cream/60 p-3 text-xs text-dauria-pine">
                                        <strong>Tanggapan Staf Gudang:</strong> {item.staf_gudang_response}
                                    </div>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center text-xs text-dauria-sage">
                            Belum ada riwayat pengaduan yang diajukan.
                        </div>
                    )}
                    <Pagination links={complaints.links} />
                </div>
            </div>
        </MitraLayout>
    );
}
