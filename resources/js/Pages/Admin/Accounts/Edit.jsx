import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function AdminAccountEdit({ account, platformSettings = {} }) {
    const { data, setData, patch, processing, errors, recentlySuccessful } = useForm({
        name: account?.name || '',
        email: account?.email || '',
        phone: account?.phone || '',
        password: '',
        password_confirmation: '',
        min_pickup_weight_grams: platformSettings.min_pickup_weight_grams ?? 3000,
        point_multiplier: platformSettings.point_multiplier ?? 1,
        support_whatsapp: platformSettings.support_whatsapp || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        patch('/admin/account', {
            preserveScroll: true,
            onSuccess: () => {
                setData((prev) => ({
                    ...prev,
                    password: '',
                    password_confirmation: '',
                }));
            },
            onError: (err) => console.error('Error simpan akun admin:', err),
        });
    };

    return (
        <AdminLayout
            title="Setelan Akun & Sistem Admin"
            subtitle="Kelola profil akun administrator yang sedang aktif serta parameter operasional Dauria."
        >
            <Head title="Setelan Admin - Dauria" />

            <form onSubmit={handleSubmit} className="space-y-6">
                {recentlySuccessful && (
                    <div className="rounded-xl border border-dauria-sage/30 bg-dauria-cream/70 px-4 py-3 text-xs font-semibold text-dauria-pine">
                        Profil admin dan parameter operasional berhasil diperbarui.
                    </div>
                )}
                {Object.keys(errors).length > 0 && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                        <p className="font-bold">Gagal menyimpan perubahan:</p>
                        <ul className="mt-1 list-inside list-disc space-y-0.5">
                            {Object.values(errors).map((err, idx) => (
                                <li key={idx}>{err}</li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Kolom Kiri: Profil Akun Admin */}
                    <section className="space-y-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] lg:col-span-6">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                            <h2 className="text-sm font-bold text-dauria-pine">
                                Profil Administrator Aktif
                            </h2>
                            <span className="rounded-full bg-dauria-cream px-2.5 py-0.5 text-[11px] font-bold uppercase text-dauria-pine">
                                {account?.role || 'Admin'}
                            </span>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700">Nama Admin</label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                                required
                            />
                            {errors.name && <p className="mt-1 text-xs text-[#8A4F4F]">{errors.name}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700">Email Login Admin</label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                                required
                            />
                            {errors.email && <p className="mt-1 text-xs text-[#8A4F4F]">{errors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700">Nomor Telepon Admin</label>
                            <input
                                type="text"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                placeholder="08xxxxxxxxxx"
                                className="mt-1.5 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                            />
                            {errors.phone && <p className="mt-1 text-xs text-[#8A4F4F]">{errors.phone}</p>}
                        </div>

                        <div className="border-t border-gray-100 pt-4">
                            <p className="text-xs font-bold text-dauria-pine">Ganti Kata Sandi Admin</p>
                            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Sandi Baru</label>
                                    <input
                                        type="password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Kosongkan jika tetap"
                                        className="mt-1 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                                    />
                                    {errors.password && (
                                        <p className="mt-1 text-xs text-[#8A4F4F]">{errors.password}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">Konfirmasi Sandi</label>
                                    <input
                                        type="password"
                                        value={data.password_confirmation}
                                        onChange={(e) => setData('password_confirmation', e.target.value)}
                                        className="mt-1 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                                    />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Kolom Kanan: Parameter Operasional Tanpa Sentuh Kode */}
                    <section className="space-y-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] lg:col-span-6">
                        <h2 className="border-b border-gray-100 pb-3 text-sm font-bold text-dauria-pine">
                            Pengaturan Operasional Platform
                        </h2>

                        <div>
                            <label className="block text-xs font-bold text-gray-700">
                                Batas Minimum Berat Jemput Kurir (gram)
                            </label>
                            <input
                                type="number"
                                min="500"
                                step="100"
                                value={data.min_pickup_weight_grams}
                                onChange={(e) => setData('min_pickup_weight_grams', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                                required
                            />
                            <p className="mt-1 text-[11px] text-gray-500">
                                Setoran di bawah {(Number(data.min_pickup_weight_grams || 0) / 1000).toLocaleString('id-ID')} kg otomatis dialihkan ke drop-off mandiri di Sorting Hub.
                            </p>
                            {errors.min_pickup_weight_grams && (
                                <p className="mt-1 text-xs text-[#8A4F4F]">{errors.min_pickup_weight_grams}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700">
                                Pengali Poin Global (Point Multiplier)
                            </label>
                            <input
                                type="number"
                                min="0.5"
                                max="10"
                                step="0.1"
                                value={data.point_multiplier}
                                onChange={(e) => setData('point_multiplier', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                                required
                            />
                            <p className="mt-1 text-[11px] text-gray-500">
                                Isi <strong>1</strong> untuk tarif normal, atau naikkan (misal <strong>1.5</strong> / <strong>2</strong>) saat campaign promo poin berlangsung.
                            </p>
                            {errors.point_multiplier && (
                                <p className="mt-1 text-xs text-[#8A4F4F]">{errors.point_multiplier}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700">
                                Kontak WhatsApp Layanan Bantuan
                            </label>
                            <input
                                type="text"
                                value={data.support_whatsapp}
                                onChange={(e) => setData('support_whatsapp', e.target.value)}
                                placeholder="0812-xxxx-xxxx"
                                className="mt-1.5 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                            />
                            {errors.support_whatsapp && (
                                <p className="mt-1 text-xs text-[#8A4F4F]">{errors.support_whatsapp}</p>
                            )}
                        </div>
                    </section>
                </div>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-xl bg-dauria-pine px-6 py-3 text-xs font-bold text-white shadow-xs transition hover:bg-[#22392B] disabled:opacity-50"
                    >
                        {processing ? 'Menyimpan Perubahan...' : 'Simpan Semua Perubahan'}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}