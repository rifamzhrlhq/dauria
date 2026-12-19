import React from 'react';
import { Link, usePage } from '@inertiajs/react';

export default function SortingHubLayout({ children }) {
    const { auth, flash } = usePage().props;

    return (
        <div className="min-h-screen bg-dauria-cream/55 font-sans">
            {/* Header / Navbar */}
            <header className="bg-dauria-pine text-white shadow-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <span className="font-bold text-xl tracking-wide">DAURIA</span>
                        <span className="bg-dauria-pine text-xs px-10 py-1 rounded font-semibold uppercase tracking-wider">
                            Sorting Hub Portal
                        </span>
                    </div>
                    <nav className="flex space-x-6 text-sm font-medium">
                        <Link href="/sortinghub/verifikasi" className="hover:text-emerald-200 transition">
                            Verifikasi Tekstil
                        </Link>
                        <Link href="/sortinghub/pendataan" className="hover:text-emerald-200 transition">
                            Pendataan Tekstil
                        </Link>
                    </nav>
                    <div className="text-xs text-emerald-100">
                        Petugas: <span className="font-semibold text-white">{auth?.user?.name || 'Petugas Sorting Hub'}</span>
                    </div>
                </div>
            </header>

            {/* Alert Flash Message */}
            {flash?.success && (
                <div className="max-w-7xl mx-auto mt-4 px-4">
                    <div className="bg-emerald-100 border border-emerald-400 text-emerald-800 px-4 py-3 rounded text-sm shadow">
                        {flash.success}
                    </div>
                </div>
            )}

            {/* Main Content Area */}
            <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                {children}
            </main>
        </div>
    );
}
