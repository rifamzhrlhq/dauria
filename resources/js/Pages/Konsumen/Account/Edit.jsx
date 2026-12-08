import { Head, useForm } from '@inertiajs/react';
import KonsumenLayout from '@/Layouts/KonsumenLayout';

export default function KonsumenAccountEdit({ account }) {
    const { data, setData, patch, processing, errors, recentlySuccessful } = useForm({
        name: account?.name || '',
        email: account?.email || '',
        phone: account?.phone || '',
        address: account?.address || '',
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        patch('/konsumen/account', {
            preserveScroll: true,
            onSuccess: () => {
                setData((prev) => ({
                    ...prev,
                    password: '',
                    password_confirmation: '',
                }));
            },
        });
    };

    return (
        <KonsumenLayout
            title="Setelan Akun"
            subtitle="Kelola informasi profil, kontak, alamat utama, dan keamanan akunmu."
        >
            <Head title="Setelan Akun - Dauria" />

            <form
                onSubmit={handleSubmit}
                className="max-w-2xl space-y-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)] sm:p-8"
            >
                {recentlySuccessful && (
                    <div className="rounded-xl border border-dauria-sage/30 bg-dauria-cream/70 px-4 py-3 text-xs font-semibold text-dauria-pine">
                        Perubahan setelan akun berhasil disimpan.
                    </div>
                )}

                <div>
                    <label className="block text-xs font-bold text-gray-700">Nama Lengkap</label>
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
                    <label className="block text-xs font-bold text-gray-700">Alamat Email</label>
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
                    <label className="block text-xs font-bold text-gray-700">Nomor Telepon / WhatsApp</label>
                    <input
                        type="text"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className="mt-1.5 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                    />
                    {errors.phone && <p className="mt-1 text-xs text-[#8A4F4F]">{errors.phone}</p>}
                </div>

                <div>
                    <label className="block text-xs font-bold text-gray-700">Alamat Default</label>
                    <textarea
                        rows={3}
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                    />
                    {errors.address && <p className="mt-1 text-xs text-[#8A4F4F]">{errors.address}</p>}
                </div>

                <div className="border-t border-gray-100 pt-5">
                    <p className="text-xs font-bold text-dauria-pine">Ubah Kata Sandi (Opsional)</p>
                    <p className="mt-0.5 text-[11px] text-gray-500">
                        Kosongkan jika tidak ingin mengganti kata sandi saat ini.
                    </p>

                    <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-semibold text-gray-700">Kata Sandi Baru</label>
                            <input
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                            />
                            {errors.password && <p className="mt-1 text-xs text-[#8A4F4F]">{errors.password}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-700">Konfirmasi Kata Sandi</label>
                            <input
                                type="password"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                            />
                        </div>
                    </div>
                </div>

                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-xl bg-dauria-pine px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#22392B] disabled:opacity-50"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </button>
                </div>
            </form>
        </KonsumenLayout>
    );
}