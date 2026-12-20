import React from 'react';
import { Link, usePage } from '@inertiajs/react';

export default function SortingHubLayout({ children, activeTab = 'dashboard' }) {
    const { auth, flash } = usePage().props;

    return (
        <div className="min-h-screen bg-slate-100 flex font-sans antialiased">
            {/* Sidebar Left - Strictly 2 Tabs */}
            <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between shadow-xl flex-shrink-0">
                <div>
                    <div className="p-5 border-b border-slate-800 flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 rounded bg-emerald-500 flex items-center justify-center font-black text-slate-950 text-lg">D</div>
                            <span className="font-extrabold text-xl tracking-wider text-white">DAURIA</span>
                        </div>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold px-2 py-0.5 rounded">SORTING HUB</span>
                    </div>

                    <div className="px-4 py-6">
                        <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3 px-3">MENU UTAMA</div>
                        <nav className="space-y-1">
                            {/* Tab 1: Dashboard */}
                            <Link
                                href="/sortinghub/verifikasi"
                                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                                    activeTab === 'dashboard'
                                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/40'
                                        : 'hover:bg-slate-800 hover:text-white text-slate-400'
                                }`}
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>
                                </svg>
                                <span>Dashboard</span>
                            </Link>

                            {/* Tab 2: Input Data */}
                            <Link
                                href="/sortinghub/pendataan"
                                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                                    activeTab === 'input'
                                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/40'
                                        : 'hover:bg-slate-800 hover:text-white text-slate-400'
                                }`}
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                                </svg>
                                <span>Input Data</span>
                            </Link>
                        </nav>
                    </div>
                </div>

                <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-950/50">
                    <div className="flex items-center space-x-3 overflow-hidden">
                        <div className="w-9 h-9 rounded-full bg-emerald-700 flex items-center justify-center font-bold text-white text-sm flex-shrink-0">
                            SH
                        </div>
                        <div className="truncate">
                            <p className="text-xs font-bold text-white truncate">{auth?.user?.name || 'SH Rian Hidayat'}</p>
                            <p className="text-[10px] text-slate-400 truncate">Petugas Sorting Hub</p>
                        </div>
                    </div>
                </div>
            </aside>

            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8">
                    <h1 className="text-lg font-bold text-slate-800">Operational Storage Hub Dashboard</h1>
                    <div className="flex items-center space-x-4">
                        <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full">
                            Status Server: Aktif
                        </span>
                    </div>
                </header>

                {flash?.success && (
                    <div className="mx-8 mt-4">
                        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-lg text-xs font-semibold shadow-sm">
                            {flash.success}
                        </div>
                    </div>
                )}

                <main className="flex-1 overflow-y-auto p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
