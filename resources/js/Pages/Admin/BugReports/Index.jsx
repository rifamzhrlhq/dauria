import { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import StatusBadge from '@/Components/Dauria/StatusBadge';
import Pagination from '@/Components/Dauria/Pagination';

export default function BugReportsIndex({
    bugReports,
    filters = {},
    severityOptions = [],
    statusOptions = [],
}) {
    const [activeTicket, setActiveTicket] = useState(null);

    const { data, setData, put, processing } = useForm({
    severity: 'low',
    status: 'in_progress',
    admin_notes: '',
    });

    const openTicketModal = (ticket) => {
        setActiveTicket(ticket);
        setData({
            severity: ticket.severity || 'low',
            status: ticket.status,
            admin_notes: ticket.admin_notes || '',
        });
    };

    const handleFilter = (key, value) => {
        const next = {
            severity: key === 'severity' ? value : filters.severity,
            status: key === 'status' ? value : filters.status,
        };
        router.get(
            '/admin/bug-reports',
            {
                severity: next.severity !== 'all' ? next.severity : undefined,
                status: next.status !== 'all' ? next.status : undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleUpdateTicket = (e) => {
        e.preventDefault();
        if (!activeTicket) return;
        put(`/admin/bug-reports/${activeTicket.id}`, {
            preserveScroll: true,
            onSuccess: () => setActiveTicket(null),
        });
    };

    return (
        <AdminLayout
            title="Laporan Bug & Kendala Operasional"
            subtitle="Tinjau dan tindak lanjuti laporan kendala yang dikirim oleh pengguna platform."
        >
            <Head title="Laporan Bug - Dauria Admin" />

            {/* Filter Bar */}
            <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-[0_1px_3px_rgba(44,73,55,0.03)] sm:grid-cols-2">
                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-xs font-semibold text-dauria-sage">Status:</span>
                    <button
                        type="button"
                        onClick={() => handleFilter('status', 'all')}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                            filters.status === 'all'
                                ? 'bg-dauria-pine text-white'
                                : 'bg-dauria-cream/60 text-gray-600 hover:text-dauria-pine'
                        }`}
                    >
                        Semua
                    </button>
                    {statusOptions.map((opt) => (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleFilter('status', opt.value)}
                            className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                                filters.status === opt.value
                                    ? 'bg-dauria-pine text-white'
                                    : 'bg-dauria-cream/60 text-gray-600 hover:text-dauria-pine'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                    <span className="mr-1 text-xs font-semibold text-dauria-sage">Urgensi:</span>
                    <button
                        type="button"
                        onClick={() => handleFilter('severity', 'all')}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                            filters.severity === 'all'
                                ? 'bg-dauria-pine text-white'
                                : 'bg-dauria-cream/60 text-gray-600 hover:text-dauria-pine'
                        }`}
                    >
                        Semua
                    </button>
                    {severityOptions.map((opt) => (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleFilter('severity', opt.value)}
                            className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                                filters.severity === opt.value
                                    ? 'bg-dauria-pine text-white'
                                    : 'bg-dauria-cream/60 text-gray-600 hover:text-dauria-pine'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tabel Tiket Kendala */}
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_1px_3px_rgba(44,73,55,0.03)]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-gray-100 bg-dauria-cream/40 text-[11px] font-semibold uppercase tracking-wider text-dauria-sage">
                            <tr>
                                <th className="px-6 py-3.5">Tiket & Judul</th>
                                <th className="px-6 py-3.5">Pelapor</th>
                                <th className="px-6 py-3.5">Urgensi</th>
                                <th className="px-6 py-3.5">Status</th>
                                <th className="px-6 py-3.5 text-right">Tindakan</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {bugReports?.data?.length > 0 ? (
                                bugReports.data.map((ticket) => (
                                    <tr key={ticket.id} className="transition-colors hover:bg-dauria-cream/20">
                                        <td className="px-6 py-4">
                                            <span className="font-mono text-[11px] font-bold text-dauria-sage">
                                                {ticket.ticket_code}
                                            </span>
                                            <p className="mt-0.5 font-semibold text-gray-800">{ticket.title}</p>
                                            <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">
                                                {ticket.description}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4 text-xs">
                                            <div className="font-semibold text-gray-800">
                                                {ticket.reporter?.name || 'Pengguna'}
                                            </div>
                                            <div className="capitalize text-dauria-sage">
                                                {ticket.reporter?.role?.replace('_', ' ') || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={ticket.severity} />
                                        </td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={ticket.status} />
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() => openTicketModal(ticket)}
                                                className="rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-dauria-pine transition-colors hover:bg-dauria-cream/60"
                                            >
                                                Tindak Lanjuti
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-xs text-dauria-sage">
                                        Tidak ada laporan kendala yang ditemukan.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Pagination links={bugReports?.links} />

            {/* Modal Tindak Lanjut Tiket */}
            {activeTicket && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-2xl border border-gray-100 bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                            <div>
                                <span className="font-mono text-xs font-bold text-dauria-sage">
                                    {activeTicket.ticket_code}
                                </span>
                                <h3 className="text-base font-bold text-dauria-pine">{activeTicket.title}</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setActiveTicket(null)}
                                className="text-xs font-semibold text-dauria-sage hover:text-dauria-pine"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="mt-4 rounded-xl bg-dauria-cream/50 p-3.5 text-xs leading-relaxed text-gray-700">
                            {activeTicket.description}
                        </div>

                        <form onSubmit={handleUpdateTicket} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700">Tingkat Urgensi</label>
                                <select
                                    value={data.severity}
                                    onChange={(e) => setData('severity', e.target.value)}
                                    className="mt-1 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                >
                                    {severityOptions.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700">Ubah Status Tiket</label>
                                <select
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value)}
                                    className="mt-1 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                >
                                    {statusOptions.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700">
                                    Catatan Penyelesaian Admin
                                </label>
                                <textarea
                                    rows={3}
                                    value={data.admin_notes}
                                    onChange={(e) => setData('admin_notes', e.target.value)}
                                    placeholder="Tuliskan tanggapan atau langkah perbaikan yang telah dilakukan..."
                                    className="mt-1 w-full rounded-xl border-gray-200 text-xs focus:border-dauria-pine focus:ring-dauria-pine"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setActiveTicket(null)}
                                    className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                                >
                                    Tutup
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-dauria-pine px-4 py-2 text-xs font-semibold text-white hover:bg-[#22392B]"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan Pembaruan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}