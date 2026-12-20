import { useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import FlashAlert from "@/Components/Dauria/FlashAlert";
import LogoutButton from "@/Components/Dauria/LogoutButton";

const NAVIGATION = [
    {
        name: "Daftar Tugas",
        href: "/kurir/dashboard",
        match: ["/kurir/dashboard", "/kurir/tasks"],
        icon: (
            <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
            </svg>
        ),
    },
    {
        name: "Riwayat Penjemputan",
        href: "/kurir/history",
        match: ["/kurir/history"],
        icon: (
            <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
            </svg>
        ),
    },
];

export default function KurirLayout({ title, subtitle, actions, children }) {
    const { url, props } = usePage();
    const hasActiveTasks = props.courierHasActiveTasks || false;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const user = props.auth?.user || {};
    const name = user.name || "Kurir Dauria";
    const initials =
        name
            .split(" ")
            .slice(0, 2)
            .map((n) => n[0])
            .join("")
            .toUpperCase() || "KR";

    const isActive = (item) => item.match.some((m) => url.startsWith(m));

    return (
        <div className="min-h-screen bg-dauria-cream/55 text-gray-800">
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/25 backdrop-blur-xs lg:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-100 bg-white transition-transform duration-200 lg:translate-x-0 ${
                    mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="flex h-16 items-center border-b border-gray-100 px-6">
                    <Link
                        href="/kurir/dashboard"
                        className="flex items-center gap-2.5"
                    >
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-dauria-pine text-sm font-bold text-white">
                            D
                        </div>
                        <div>
                            <span className="text-base font-bold tracking-tight text-dauria-pine">
                                Dauria
                            </span>
                            <span className="ml-1.5 rounded-md bg-dauria-cream px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-dauria-sage">
                                Kurir
                            </span>
                        </div>
                    </Link>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto px-3.5 py-5">
                    <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-dauria-sage">
                        Menu Kurir
                    </p>
                    {NAVIGATION.map((item) => {
                        const active = isActive(item);
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                                    active
                                        ? "bg-dauria-pine text-white shadow-xs"
                                        : "text-gray-600 hover:bg-dauria-cream/70 hover:text-dauria-pine"
                                }`}
                            >
                                <span
                                    className={
                                        active
                                            ? "text-white"
                                            : "text-dauria-sage"
                                    }
                                >
                                    {item.icon}
                                </span>
                                <span>{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-gray-100 p-4">
                    {hasActiveTasks ? (
                        <div
                            title="Tidak bisa logout saat ada tugas aktif"
                            className="flex w-full cursor-not-allowed items-center justify-between rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 opacity-60"
                        >
                            <div>
                                <div className="text-[11px] font-medium text-dauria-sage">
                                    Sesi Akun
                                </div>
                                <div className="mt-0.5 text-xs font-bold text-gray-400">
                                    Keluar (terkunci)
                                </div>
                            </div>
                            <svg
                                className="h-4 w-4 text-gray-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.8}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                />
                            </svg>
                        </div>
                    ) : (
                        <LogoutButton />
                    )}
                </div>
            </aside>

            <div className="lg:pl-64">
                <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gray-100 bg-white/90 px-4 backdrop-blur-md sm:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            aria-label="Buka Menu"
                            className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 lg:hidden"
                        >
                            <svg
                                className="h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 6h16M4 12h16M4 18h16"
                                />
                            </svg>
                        </button>
                        <div>
                            <h1 className="text-base font-bold text-dauria-pine sm:text-lg">
                                {title}
                            </h1>
                            {subtitle && (
                                <p className="hidden text-xs text-dauria-sage sm:block">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {actions}
                        <div className="flex items-center gap-2.5 border-l border-gray-100 pl-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-dauria-blush/60 text-xs font-bold text-dauria-pine">
                                {initials}
                            </div>
                            <div className="hidden text-left sm:block">
                                <p className="text-xs font-semibold text-gray-800">
                                    {name}
                                </p>
                                <p className="text-[11px] text-dauria-sage">
                                    Kurir Penjemputan
                                </p>
                            </div>
                        </div>
                        <div className="lg:hidden">
                            {hasActiveTasks ? (
                                <div
                                    title="Tidak bisa logout saat ada tugas aktif"
                                    className="rounded-xl border border-gray-200 p-2 text-gray-400 opacity-60"
                                >
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={1.8}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                        />
                                    </svg>
                                </div>
                            ) : (
                                <LogoutButton variant="icon" />
                            )}
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-4 py-7 sm:px-8">
                    <FlashAlert />
                    {children}
                </main>
            </div>
        </div>
    );
}
