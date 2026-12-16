import { useState } from "react";
import { Head, router, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import StatusBadge from "@/Components/Dauria/StatusBadge";
import Pagination from "@/Components/Dauria/Pagination";

const DEFAULT_OPERATIONAL_ROLES = [
    { value: "kurir", label: "Kurir" },
    { value: "sorting_hub", label: "Sorting Hub" },
    { value: "staf_gudang", label: "Staf Gudang" },
    { value: "mitra", label: "Mitra" },
];

export default function AccountsIndex({
    accounts,
    filters = {},
    roleOptions = [],
    creatableRoles = [],
}) {
    const [search, setSearch] = useState(filters.search || "");
    const [role, setRole] = useState(filters.role || "all");
    const [modalOpen, setModalOpen] = useState(false);

    const availableCreatableRoles =
        creatableRoles.length > 0
            ? creatableRoles
            : roleOptions.filter(
                    (r) => !["admin", "konsumen"].includes(r.value),
                ).length > 0
              ? roleOptions.filter(
                    (r) => !["admin", "konsumen"].includes(r.value),
                )
              : DEFAULT_OPERATIONAL_ROLES;

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            name: "",
            email: "",
            role: availableCreatableRoles[0]?.value || "kurir",
            password: "",
        });

    const handleFilter = (nextRole, nextSearch) => {
        router.get(
            "/admin/accounts",
            {
                role: nextRole !== "all" ? nextRole : undefined,
                search: nextSearch || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleCreateAccount = (e) => {
        e.preventDefault();
        post("/admin/accounts", {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setModalOpen(false);
            },
        });
    };

    const handleToggleStatus = (account) => {
        router.patch(
            `/admin/accounts/${account.id}/toggle-status`,
            {},
            { preserveScroll: true },
        );
    };

    const handleDelete = (account) => {
        if (
            confirm(
                `Yakin ingin menghapus akun ${account.name} dari daftar aktif?`,
            )
        ) {
            router.delete(`/admin/accounts/${account.id}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <AdminLayout
            title="Manajemen Akun Pengguna"
            subtitle="Kelola akun konsumen, kurir, staf sorting hub, gudang, dan mitra daur ulang."
            actions={
                <button
                    type="button"
                    onClick={() => {
                        clearErrors();
                        setModalOpen(true);
                    }}
                    className="rounded-xl bg-dauria-pine px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#22392B]"
                >
                    + Tambah Akun Baru
                </button>
            }
        >
            <Head title="Manajemen Akun - Dauria Admin" />

            {/* Filter & Pencarian */}
            <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-[0_1px_3px_rgba(44,73,55,0.03)] sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => {
                            setRole("all");
                            handleFilter("all", search);
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                            role === "all"
                                ? "bg-dauria-pine text-white"
                                : "bg-dauria-cream/60 text-gray-600 hover:text-dauria-pine"
                        }`}
                    >
                        Semua Pengguna
                    </button>
                    {roleOptions.map((opt) => (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                                setRole(opt.value);
                                handleFilter(opt.value, search);
                            }}
                            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                                role === opt.value
                                    ? "bg-dauria-pine text-white"
                                    : "bg-dauria-cream/60 text-gray-600 hover:text-dauria-pine"
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        handleFilter(role, search);
                    }}
                    className="flex items-center gap-2"
                >
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama atau email..."
                        className="w-full rounded-xl border-gray-200 bg-white px-3.5 py-1.5 text-xs text-gray-700 placeholder-gray-400 focus:border-dauria-pine focus:ring-dauria-pine sm:w-60"
                    />
                    <button
                        type="submit"
                        className="rounded-xl border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-dauria-pine hover:bg-dauria-cream/60"
                    >
                        Cari
                    </button>
                </form>
            </div>

            {/* Tabel Daftar Akun */}
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_1px_3px_rgba(44,73,55,0.03)]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-gray-100 bg-dauria-cream/40 text-[11px] font-semibold uppercase tracking-wider text-dauria-sage">
                            <tr>
                                <th className="px-6 py-3.5">Kode & Nama</th>
                                <th className="px-6 py-3.5">Peran</th>
                                <th className="px-6 py-3.5">Saldo Poin</th>
                                <th className="px-6 py-3.5">Status</th>
                                <th className="px-6 py-3.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {accounts?.data?.length > 0 ? (
                                accounts.data.map((account) => (
                                    <tr
                                        key={account.id}
                                        className="transition-colors hover:bg-dauria-cream/20"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-gray-800">
                                                {account.name}
                                            </div>
                                            <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-500">
                                                <span className="font-mono text-[11px] text-dauria-sage">
                                                    {account.account_code}
                                                </span>
                                                <span>•</span>
                                                <span>{account.email}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="rounded-lg bg-dauria-cream px-2.5 py-1 text-xs font-medium capitalize text-dauria-pine">
                                                {account.role?.replace(
                                                    "_",
                                                    " ",
                                                )}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-xs font-semibold text-dauria-pine">
                                            {Number(
                                                account.points_balance || 0,
                                            ).toLocaleString("id-ID")}{" "}
                                            pts
                                        </td>
                                        <td className="px-6 py-4">
                                            <StatusBadge
                                                status={account.status}
                                                label={
                                                    account.status === "pending"
                                                        ? "Menunggu Verifikasi"
                                                        : undefined
                                                }
                                            />
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="inline-flex items-center justify-end gap-2 whitespace-nowrap">
                                                {account.status ===
                                                "pending" ? (
                                                    <button
                                                        type="button"
                                                        disabled
                                                        title="Akun aktif otomatis setelah verifikasi OTP"
                                                        className="w-24 cursor-not-allowed rounded-lg border border-gray-100 bg-gray-50 px-2.5 py-1 text-center text-xs font-medium text-gray-400"
                                                    >
                                                        Aktifkan
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleToggleStatus(
                                                                account,
                                                            )
                                                        }
                                                        className={`w-24 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-center text-xs font-medium text-gray-600 transition-colors ${
                                                            account.status ===
                                                            "active"
                                                                ? "hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                                                                : "hover:border-dauria-pine hover:bg-dauria-cream/60 hover:text-dauria-pine"
                                                        }`}
                                                    >
                                                        {account.status ===
                                                        "active"
                                                            ? "Tangguhkan"
                                                            : "Aktifkan"}
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(account)
                                                    }
                                                    className="w-16 rounded-lg border border-dauria-rose/30 bg-dauria-blush/20 px-2.5 py-1 text-center text-xs font-medium text-[#8A4F4F] transition-colors hover:bg-dauria-blush/50"
                                                >
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-6 py-12 text-center text-xs text-dauria-sage"
                                    >
                                        Tidak ada data akun yang sesuai dengan
                                        filter saat ini.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Pagination links={accounts?.links} />

            {/* Modal Tambah Akun */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                            <h3 className="text-base font-bold text-dauria-pine">
                                Tambah Akun Operasional
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="text-xs font-semibold text-dauria-sage hover:text-dauria-pine"
                            >
                                ✕
                            </button>
                        </div>

                        <form
                            onSubmit={handleCreateAccount}
                            className="mt-4 space-y-4"
                        >
                            <div>
                                <label className="block text-xs font-semibold text-gray-700">
                                    Nama Lengkap
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData("name", e.target.value)
                                    }
                                    className="mt-1 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                                    placeholder="Contoh: Budi Santoso"
                                />
                                {errors.name && (
                                    <p className="mt-1 text-xs text-[#8A4F4F]">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700">
                                    Alamat Email
                                </label>
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) =>
                                        setData("email", e.target.value)
                                    }
                                    className="mt-1 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                                    placeholder="nama@dauria.id"
                                />
                                {errors.email && (
                                    <p className="mt-1 text-xs text-[#8A4F4F]">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700">
                                    Role / Peran
                                </label>
                                <select
                                    value={data.role}
                                    onChange={(e) =>
                                        setData("role", e.target.value)
                                    }
                                    className="mt-1 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                                >
                                    {availableCreatableRoles.map((r) => (
                                        <option key={r.value} value={r.value}>
                                            {r.label}
                                        </option>
                                    ))}
                                </select>
                                {errors.role && (
                                    <p className="mt-1 text-xs text-[#8A4F4F]">
                                        {errors.role}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700">
                                    Kata Sandi Awal
                                </label>
                                <input
                                    type="password"
                                    value={data.password}
                                    onChange={(e) =>
                                        setData("password", e.target.value)
                                    }
                                    className="mt-1 w-full rounded-xl border-gray-200 text-sm focus:border-dauria-pine focus:ring-dauria-pine"
                                    placeholder="Minimal 8 karakter"
                                />
                                {errors.password && (
                                    <p className="mt-1 text-xs text-[#8A4F4F]">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-dauria-pine px-4 py-2 text-xs font-semibold text-white hover:bg-[#22392B] disabled:opacity-50"
                                >
                                    {processing
                                        ? "Menyimpan..."
                                        : "Simpan Akun"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
