import { useState } from "react";
import { Link, usePage, router } from "@inertiajs/react";
import FlashAlert from "@/Components/Dauria/FlashAlert";

const NAVIGATION = [
    {
        name: "Dashboard",
        href: "/konsumen/dashboard",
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
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
            </svg>
        ),
    },
    {
        name: "Setor Tekstil",
        href: "/konsumen/submissions/create",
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
                    d="M12 4v16m8-8H4"
                />
            </svg>
        ),
    },
    {
        name: "Riwayat & Lacak",
        href: "/konsumen/submissions",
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
        name: "Katalog Voucher",
        href: "/konsumen/vouchers",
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
                    d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
                />
            </svg>
        ),
    },
    {
        name: "Bantuan & Kendala",
        href: "/konsumen/support",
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
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
            </svg>
        ),
    },
];

export default function KonsumenLayout({ title, subtitle, actions, children }) {
    const { url, props } = usePage();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const handleLogout = () => {
        if (!window.confirm("Yakin ingin keluar dari akun?")) return;

        router.post(
            route("logout"),
            {},
            {
                onStart: () => setLoggingOut(true),
                onFinish: () => setLoggingOut(false),
            },
        );
    };

    const consumer = props.auth?.consumer || props.consumer || {};
    const pointsBalance = Number(consumer.points_balance ?? 0);
    const consumerName = consumer.name || "Sahabat Dauria";
    const initials =
        consumerName
            .split(" ")
            .slice(0, 2)
            .map((n) => n[0])
            .join("")
            .toUpperCase() || "KN";

    const isActive = (href) => {
        if (href === "/konsumen/submissions") {
            return (
                url === "/konsumen/submissions" ||
                (url.startsWith("/konsumen/submissions/") &&
                    !url.endsWith("/create"))
            );
        }
        return url.startsWith(href);
    };

    return (
        <div className="min-h-screen bg-dauria-cream/55 text-gray-800">
            {/* Mobile Backdrop */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/20 backdrop-blur-xs lg:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-100 bg-white transition-transform duration-200 lg:translate-x-0 ${
                    mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                {/* Brand Header */}
                <div className="flex h-16 items-center justify-between border-b border-gray-100 px-6">
                    <Link
                        href="/konsumen/dashboard"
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
                                Konsumen
                            </span>
                        </div>
                    </Link>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 space-y-1 px-3.5 py-5">
                    <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-dauria-sage">
                        Menu Konsumen
                    </p>
                    {NAVIGATION.map((item) => {
                        const active = isActive(item.href);
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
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
                    <Link
                        href="/konsumen/account"
                        className="flex items-center justify-between rounded-2xl border border-gray-100 bg-dauria-cream/55 px-4 py-3 text-left transition hover:border-dauria-pine/30 hover:bg-dauria-cream"
                    >
                        <div>
                            <div className="text-[11px] font-medium text-dauria-sage">
                                Preferensi Pengguna
                            </div>
                            <div className="mt-0.5 text-xs font-bold text-dauria-pine">
                                Setelan Akun
                            </div>
                        </div>
                        <span className="text-sm font-semibold text-dauria-pine">
                            →
                        </span>
                    </Link>

                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="mt-2 flex w-full items-center justify-between rounded-2xl border border-gray-100 bg-white px-4 py-3 text-left transition hover:border-rose-200 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <div>
                            <div className="text-[11px] font-medium text-dauria-sage">
                                Sesi Akun
                            </div>
                            <div className="mt-0.5 text-xs font-bold text-rose-600">
                                {loggingOut ? "Mengakhiri sesi…" : "Keluar"}
                            </div>
                        </div>
                        <svg
                            className="h-4 w-4 text-rose-500"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.8}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                            />
                        </svg>
                    </button>
                </div>
            </aside>

            {/* Main Content Wrapper */}
            <div className="lg:pl-64">
                {/* Top Header */}
                <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gray-100 bg-white/90 px-4 backdrop-blur-md sm:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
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

                        <Link
                            href="/konsumen/vouchers"
                            className="rounded-xl border border-dauria-pine/15 bg-dauria-cream/70 px-3 py-1.5 text-xs font-bold text-dauria-pine transition hover:border-dauria-pine/30"
                        >
                            {pointsBalance.toLocaleString("id-ID")} pts
                        </Link>

                        <div className="flex items-center gap-2.5 border-l border-gray-100 pl-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-dauria-blush/60 text-xs font-bold text-dauria-pine">
                                {initials}
                            </div>
                            <div className="hidden text-left sm:block">
                                <p className="text-xs font-semibold text-gray-800">
                                    {consumerName}
                                </p>
                                <p className="text-[11px] text-dauria-sage">
                                    Akun Konsumen
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            title="Keluar"
                            className="rounded-xl border border-gray-200 p-2 text-gray-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-60 lg:hidden"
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
                                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                                />
                            </svg>
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="mx-auto max-w-7xl px-4 py-7 sm:px-8">
                    <FlashAlert />
                    {children}
                </main>
            </div>
        </div>
    );
}
