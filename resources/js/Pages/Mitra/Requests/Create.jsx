// resources/js/Pages/Mitra/Requests/Create.jsx
import { Head, Link, useForm } from '@inertiajs/react';
import MitraLayout from '@/Layouts/MitraLayout';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';

export default function RequestCreate({
    categories = [],
    availableTextiles = [],
    selectedTextile = null,
    defaultReserveMode = false,
}) {
    const { data, setData, post, processing, errors } = useForm({
        warehouse_textile_id: selectedTextile?.id || '',
        textile_category_id: selectedTextile?.textile_category_id || '',
        request_type: selectedTextile?.allocation_type || 'reuse',
        is_reservation: defaultReserveMode || selectedTextile?.availability_status === 'out_of_stock',
        material_needed: selectedTextile?.material || '',
        requested_quantity: '',
        requested_weight_kg: '',
        needed_date: '',
        notes: '',
    });

    const handleSelectStock = (textileId) => {
        const found = availableTextiles.find((t) => String(t.id) === String(textileId));
        if (found) {
            setData((prev) => ({
                ...prev,
                warehouse_textile_id: found.id,
                textile_category_id: found.textile_category_id,
                request_type: found.allocation_type,
                material_needed: found.material,
                is_reservation: found.availability_status === 'out_of_stock',
            }));
        } else {
            setData('warehouse_textile_id', '');
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post('/mitra/requests');
    };

    return (
        <MitraLayout
            title={data.is_reservation ? 'Formulir Reservasi Tekstil' : 'Ajukan Permintaan Tekstil'}
            subtitle="Tentukan spesifikasi kebutuhan Reuse (jumlah unit) atau Recycle (berat kg) untuk dicocokkan dengan gudang."
            actions={
                <Link
                    href="/mitra/requests"
                    className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700"
                >
                    ← Daftar Permintaan
                </Link>
            }
        >
            <Head title="Ajukan Permintaan Tekstil - Dauria" />

            <form
                onSubmit={submit}
                className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-xs sm:p-8"
            >
                {/* Pilihan Mode: Permintaan Langsung vs Reservasi */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                        type="button"
                        onClick={() => setData('is_reservation', false)}
                        className={`rounded-xl border p-4 text-left transition ${
                            !data.is_reservation
                                ? 'border-dauria-pine bg-dauria-cream/60'
                                : 'border-gray-200 hover:bg-gray-50'
                        }`}
                    >
                        <div className="text-xs font-bold text-dauria-pine">Permintaan Stok Tersedia</div>
                        <p className="mt-1 text-[11px] text-gray-500">
                            Langsung dicocokkan dengan inventaris gudang yang siap kirim.
                        </p>
                    </button>

                    <button
                        type="button"
                        onClick={() => setData('is_reservation', true)}
                        className={`rounded-xl border p-4 text-left transition ${
                            data.is_reservation
                                ? 'border-dauria-rose bg-dauria-blush/35'
                                : 'border-gray-200 hover:bg-gray-50'
                        }`}
                    >
                        <div className="text-xs font-bold text-[#7D5252]">Reservasi / Pre-Order</div>
                        <p className="mt-1 text-[11px] text-gray-500">
                            Booking prioritas apabila material tekstil belum tersedia di gudang.
                        </p>
                    </button>
                </div>

                {/* Pilih dari Katalog Gudang (Opsional) */}
                <div>
                    <InputLabel value="Pilih Referensi Stok Gudang (Opsional)" />
                    <select
                        value={data.warehouse_textile_id}
                        onChange={(e) => handleSelectStock(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                    >
                        <option value="">-- Input Kebutuhan Spesifik Secara Manual --</option>
                        {availableTextiles.map((t) => (
                            <option key={t.id} value={t.id}>
                                [{t.textile_code}] {t.material} ({t.allocation_type.toUpperCase()}) -{' '}
                                {t.availability_status === 'out_of_stock'
                                    ? 'Stok Kosong (Reservasi)'
                                    : `Tersedia ${t.available_quantity} pcs / ${t.available_weight_kg} kg`}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Jenis Permintaan: Reuse vs Recycle (FR-40 & FR-41) */}
                <div>
                    <InputLabel value="Jenis Kebutuhan Tekstil *" />
                    <div className="mt-1.5 grid grid-cols-2 gap-3">
                        <label
                            className={`flex cursor-pointer items-center justify-center rounded-xl border py-3 text-xs font-bold transition ${
                                data.request_type === 'reuse'
                                    ? 'border-dauria-pine bg-dauria-pine text-white'
                                    : 'border-gray-200 bg-white text-gray-700'
                            }`}
                        >
                            <input
                                type="radio"
                                name="request_type"
                                value="reuse"
                                checked={data.request_type === 'reuse'}
                                onChange={(e) => setData('request_type', e.target.value)}
                                className="sr-only"
                            />
                            REUSE (Satuan Pcs / Layak Pakai)
                        </label>

                        <label
                            className={`flex cursor-pointer items-center justify-center rounded-xl border py-3 text-xs font-bold transition ${
                                data.request_type === 'recycle'
                                    ? 'border-dauria-pine bg-dauria-pine text-white'
                                    : 'border-gray-200 bg-white text-gray-700'
                            }`}
                        >
                            <input
                                type="radio"
                                name="request_type"
                                value="recycle"
                                checked={data.request_type === 'recycle'}
                                onChange={(e) => setData('request_type', e.target.value)}
                                className="sr-only"
                            />
                            RECYCLE (Satuan Kg / Daur Ulang)
                        </label>
                    </div>
                </div>

                {/* Material & Kategori */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <InputLabel value="Jenis Material Tekstil *" />
                        <TextInput
                            value={data.material_needed}
                            onChange={(e) => setData('material_needed', e.target.value)}
                            placeholder="Contoh: Katun Combed, Denim, Linen"
                            className="mt-1.5 w-full text-xs"
                        />
                        <InputError message={errors.material_needed} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel value="Kategori Pakaian / Serat" />
                        <select
                            value={data.textile_category_id}
                            onChange={(e) => setData('textile_category_id', e.target.value)}
                            className="mt-1.5 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                        >
                            <option value="">Pilih Kategori</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Input Kondisional: Jumlah (Reuse) vs Berat (Recycle) */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {data.request_type === 'reuse' ? (
                        <div>
                            <InputLabel value="Jumlah Tekstil Dibutuhkan (pcs) *" />
                            <TextInput
                                type="number"
                                min="1"
                                value={data.requested_quantity}
                                onChange={(e) => setData('requested_quantity', e.target.value)}
                                placeholder="Misal: 100"
                                className="mt-1.5 w-full text-xs"
                            />
                            <InputError message={errors.requested_quantity} className="mt-1" />
                        </div>
                    ) : (
                        <div>
                            <InputLabel value="Berat Tekstil Dibutuhkan (kg) *" />
                            <TextInput
                                type="number"
                                step="0.5"
                                min="0.5"
                                value={data.requested_weight_kg}
                                onChange={(e) => setData('requested_weight_kg', e.target.value)}
                                placeholder="Misal: 250"
                                className="mt-1.5 w-full text-xs"
                            />
                            <InputError message={errors.requested_weight_kg} className="mt-1" />
                        </div>
                    )}

                    <div>
                        <InputLabel value="Target Tanggal Kebutuhan" />
                        <TextInput
                            type="date"
                            value={data.needed_date}
                            onChange={(e) => setData('needed_date', e.target.value)}
                            className="mt-1.5 w-full text-xs"
                        />
                        <InputError message={errors.needed_date} className="mt-1" />
                    </div>
                </div>

                <div>
                    <InputLabel value="Catatan Spesifikasi Tambahan" />
                    <textarea
                        rows={3}
                        value={data.notes}
                        onChange={(e) => setData('notes', e.target.value)}
                        placeholder="Tuliskan preferensi ukuran, warna, atau persyaratan khusus..."
                        className="mt-1.5 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                    />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                    <Link
                        href="/mitra/requests"
                        className="rounded-xl border border-gray-200 px-5 py-2.5 text-xs font-semibold text-gray-700"
                    >
                        Batal
                    </Link>
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-xl bg-dauria-pine px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#22392B] disabled:opacity-50"
                    >
                        {data.is_reservation ? 'Kirim Pengajuan Reservasi' : 'Kirim Permintaan Tekstil'}
                    </button>
                </div>
            </form>
        </MitraLayout>
    );
}
