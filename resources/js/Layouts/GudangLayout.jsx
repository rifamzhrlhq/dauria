import React from 'react';
import { Link, usePage } from '@inertiajs/react';

export default function GudangLayout({ children, activeTab = '' }) {
    const { auth, flash } = usePage().props;
    const url = usePage().url;

    // Detect active route
    const isStok = activeTab === 'stok' || url.includes('/gudang/stok');
    const isPermintaan = activeTab === 'permintaan' || url.includes('/gudang/permintaan');
    const isPengaduan = activeTab === 'pengaduan' || url.includes('/gudang/pengaduan');

    return (
        <div className="min-h-screen flex bg-[#FAF7F2] font-sans">
            {/* Sidebar Navigation - Fixed to left edge */}
            <aside className="w-64 bg-white border-r border-[#E5DFD3] min-h-screen flex flex-col shrink-0 shadow-sm">
                {/* Brand Logo & Header */}
                <div className="p-6 border-b border-[#E5DFD3] flex items-center justify-between">
                    <div>
                        <span className="font-extrabold text-2xl tracking-wide text-slate-900">Dauria</span>
                        <div className="mt-1">
                            <span className="bg-[#1c4532]/10 text-[#1c4532] text-[11px] px-2.5 py-0.5 rounded-full font-semibold border border-[#1c4532]/20">
                                Staf Gudang Portal
                            </span>
                        </div>
                    </div>
                </div>

                {/* Sidebar Navigation Menu */}
                <nav className="flex-1 py-6 px-3 space-y-1.5">
                    <Link
                        href="/gudang/stok"
                        className={`w-full px-4 py-3 rounded-lg text-sm font-medium flex items-center space-x-3 transition-all ${
                            isStok
                                ? 'bg-[#1c4532] text-white font-semibold shadow-sm'
                                : 'text-slate-600 hover:bg-[#1c4532]/10 hover:text-[#1c4532]'
                        }`}
                    >
                        {/* Minimalist SVG Icon */}
                        <svg className="w-4 h-4 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="1.75">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                        <span>Pengelolaan Stok</span>
                    </Link>

                    <Link
                        href="/gudang/permintaan"
                        className={`w-full px-4 py-3 rounded-lg text-sm font-medium flex items-center space-x-3 transition-all ${
                            isPermintaan
                                ? 'bg-[#1c4532] text-white font-semibold shadow-sm'
                                : 'text-slate-600 hover:bg-[#1c4532]/10 hover:text-[#1c4532]'
                        }`}
                    >
                        {/* Minimalist SVG Icon */}
                        <svg className="w-4 h-4 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="1.75">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0C2.678 5.578 2.25 6.058 2.25 6.625v.958" />
                        </svg>
                        <span>Permintaan & Matching</span>
                    </Link>

                    <Link
                        href="/gudang/pengaduan"
                        className={`w-full px-4 py-3 rounded-lg text-sm font-medium flex items-center space-x-3 transition-all ${
                            isPengaduan
                                ? 'bg-[#1c4532] text-white font-semibold shadow-sm'
                                : 'text-slate-600 hover:bg-[#1c4532]/10 hover:text-[#1c4532]'
                        }`}
                    >
                        {/* Minimalist SVG Icon */}
                        <svg className="w-4 h-4 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="1.75">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                        </svg>
                        <span>Verifikasi Pengaduan</span>
                    </Link>
                </nav>

                {/* Staff Info Footer */}
                <div className="p-4 border-t border-[#E5DFD3] bg-[#FAF7F2]/60">
                    <div className="min-w-0 pr-2">
                        <div className="text-[10px] text-slate-500 uppercase tracking-wider font-medium">Log Masuk Sebagai</div>
                        <div className="text-xs font-semibold text-[#1c4532] truncate">
                            {auth?.user?.name || 'Petugas Gudang'}
                        </div>
                    </div>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs px-2.5 py-1.5 rounded-lg font-medium transition-all flex items-center space-x-1 shrink-0 shadow-2xs"
                    >
                        <svg className="w-3.5 h-3.5 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="1.75">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l3 3m0 0l-3 3m3-3H2.25" />
                        </svg>
                        <span>Keluar</span>
                    </Link>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 min-w-0 bg-[#FAF7F2] flex flex-col">
                {/* Top Header Bar */}
                <header className="bg-dauria-pine border-b border-[#E5DFD3] px-6 py-4 flex items-center justify-between shadow-2xs">
                    <div className="text-sm text-white font-semibold text-[#1c4532]">
                        Dauria Circular Logistics Staf Gudang Portal
                    </div>
                    <div className="text-xs text-white">
                        Aktor: <span className="font-semibold text-slate-300">Staf Gudang (Warehouse)</span>
                    </div>
                </header>

                {/* Alert Flash Message */}
                {flash?.success && (
                    <div className="p-6 pb-0">
                        <div className="bg-[#1c4532]/10 border border-[#1c4532]/30 text-[#1c4532] px-4 py-3 rounded-xl text-sm font-medium shadow-xs">
                            {flash.success}
                        </div>
                    </div>
                )}

                {/* Page Body */}
                <main className="p-6 lg:p-8 flex-1">
                    {children}
                </main>
            </div>
        </div>
    );
}
