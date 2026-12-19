import React from 'react';
import { Link, usePage } from '@inertiajs/react';

export default function GudangLayout({ children }) {
    const { auth, flash } = usePage().props;

    return (
        <div className="min-h-screen bg-slate-100 font-sans">
            {/* Top Navigation Bar */}
            <header className="bg-slate-800 text-white shadow-lg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <span className="font-extrabold text-xl text-amber-400">DAURIA</span>
                        <span className="bg-slate-700 text-xs px-2 py-1 rounded font-semibold text-slate-200 uppercase tracking-wider">
                            Staf Gudang Portal
                        </span>
                    </div>
                    <nav className="flex space-x-6 text-sm font-medium">
                        <Link href="/gudang/stok" className="hover:text-amber-400 transition">
                            Pengelolaan Stok
                        </Link>
                        <Link href="/gudang/permintaan" className="hover:text-amber-400 transition">
                            Permintaan & Matching
                        </Link>
                        <Link href="/gudang/pengaduan" className="hover:text-amber-400 transition">
                            Verifikasi Pengaduan
                        </Link>
                    </nav>
                    <div className="text-xs text-slate-300">
                        Staf Gudang: <span className="font-semibold text-white">{auth?.user?.name || 'Petugas Gudang'}</span>
                    </div>
                </div>
            </header>

            {/* Alert Flash Notification */}
            {flash?.success && (
                <div className="max-w-7xl mx-auto mt-4 px-4">
                    <div className="bg-emerald-100 border border-emerald-400 text-emerald-800 px-4 py-3 rounded text-sm shadow">
                        {flash.success}
                    </div>
                </div>
            )}

            {/* Page Body */}
            <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                {children}
            </main>
        </div>
    );
}
