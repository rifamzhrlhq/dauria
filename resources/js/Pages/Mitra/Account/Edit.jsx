// resources/js/Pages/Mitra/Account/Edit.jsx
import { Head, useForm } from '@inertiajs/react';
import MitraLayout from '@/Layouts/MitraLayout';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';

export default function PartnerAccountEdit({ account }) {
    const { data, setData, patch, processing, errors } = useForm({
        name: account.name || '',
        email: account.email || '',
        phone: account.phone || '',
        address: account.address || '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        patch('/mitra/account');
    };

    return (
        <MitraLayout
            title="Profil & Pengaturan Akun Mitra"
            subtitle="Perbarui informasi instansi mitra, kontak operasional, alamat penerima, dan kata sandi."
        >
            <Head title="Pengaturan Akun Mitra - Dauria" />

            <form
                onSubmit={submit}
                className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-xs sm:p-8"
            >
                <div>
                    <InputLabel value="Nama Perusahaan / Mitra" />
                    <TextInput
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        className="mt-1.5 w-full text-xs"
                    />
                    <InputError message={errors.name} className="mt-1" />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <InputLabel value="Email Akun" />
                        <TextInput
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className="mt-1.5 w-full text-xs"
                        />
                        <InputError message={errors.email} className="mt-1" />
                    </div>
                    <div>
                        <InputLabel value="Nomor Telepon / WhatsApp" />
                        <TextInput
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            className="mt-1.5 w-full text-xs"
                        />
                    </div>
                </div>

                <div>
                    <InputLabel value="Alamat Gudang / Lokasi Penerimaan Mitra" />
                    <textarea
                        rows={3}
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                    />
                </div>

                <div className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-2">
                    <div>
                        <InputLabel value="Kata Sandi Baru (Opsional)" />
                        <TextInput
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className="mt-1.5 w-full text-xs"
                        />
                        <InputError message={errors.password} className="mt-1" />
                    </div>
                    <div>
                        <InputLabel value="Konfirmasi Kata Sandi Baru" />
                        <TextInput
                            type="password"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            className="mt-1.5 w-full text-xs"
                        />
                    </div>
                </div>

                <div className="flex justify-end pt-2">
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-xl bg-dauria-pine px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#22392B]"
                    >
                        Simpan Perubahan Profil
                    </button>
                </div>
            </form>
        </MitraLayout>
    );
}
