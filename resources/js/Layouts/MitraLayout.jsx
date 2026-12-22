import { useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import FlashAlert from "@/Components/Dauria/FlashAlert";
import LogoutButton from "@/Components/Dauria/LogoutButton";

const NAVIGATION = [
    {
        name: "Dashboard",
        href: "/mitra/dashboard",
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
        name: "Ketersediaan Stok",
        href: "/mitra/catalog",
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
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                />
            </svg>
        ),
    },
    {
        name: "Permintaan & Reservasi",
        href: "/mitra/requests",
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
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
            </svg>
        ),
    },
    {
        name: "Periksa Penerimaan",
        href: "/mitra/deliveries",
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
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
            </svg>
        ),
    },
    {
        name: "Pengaduan",
        href: "/mitra/complaints",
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
    {
        name: "Chat dengan Gudang",
        href: "/mitra/chat",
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
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                />
            </svg>
        ),
    },
];

export default function MitraLayout({ title, subtitle, actions, children }) {
    const { url, props } = usePage();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const mitra = props.mitra || props.auth?.user || {};
    const mitraName = mitra.name || "Mitra Sirkular Dauria";
    const initials =
        mitraName
            .split(" ")
            .slice(0, 2)
            .map((n) => n[0])
            .join("")
            .toUpperCase() || "MT";

    const isActive = (href) => url.startsWith(href);

    return (
        <div className="min-h-screen bg-dauria-cream/55 text-gray-800">
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/25 backdrop-blur-xs lg:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-100 bg-white transition-transform duration-200 lg:translate-x-0 ${
                    mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="flex h-16 items-center justify-between border-b border-gray-100 px-6">
                    <Link
                        href="/mitra/dashboard"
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
                                Mitra
                            </span>
                        </div>
                    </Link>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto px-3.5 py-5">
                    <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-dauria-sage">
                        Menu Mitra Industri
                    </p>
                    {NAVIGATION.map((item) => {
                        const active = isActive(item.href);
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
                    <Link
                        href="/mitra/account"
                        className="flex items-center justify-between rounded-2xl border border-gray-100 bg-dauria-cream/55 px-4 py-3 text-left transition hover:border-dauria-pine/30 hover:bg-dauria-cream"
                    >
                        <div>
                            <div className="text-[11px] font-medium text-dauria-sage">
                                Preferensi Akun
                            </div>
                            <div className="mt-0.5 text-xs font-bold text-dauria-pine">
                                Profil & Pengaturan
                            </div>
                        </div>
                        <span className="text-sm font-semibold text-dauria-pine">
                            →
                        </span>
                    </Link>
                    <LogoutButton className="mt-2" />
                </div>
            </aside>

            {/* Main Content */}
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
                                    {mitraName}
                                </p>
                                <p className="text-[11px] text-dauria-sage">
                                    Mitra Reuse & Recycle
                                </p>
                            </div>
                        </div>

                        <div className="lg:hidden">
                            <LogoutButton variant="icon" />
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
