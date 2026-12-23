import React from 'react';
import { Link, usePage } from '@inertiajs/react';

export default function SortingHubLayout({ children, activeTab }) {
    const { auth } = usePage().props;
    const { url } = usePage();
    const currentTab = activeTab || (url.includes('/sortinghub/pendataan') ? 'input' : 'dashboard');

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 font-sans flex flex-col md:flex-row">
            {/* Sidebar Left */}
            <aside className="w-full md:w-64 bg-white border-r border-slate-400 p-4 flex flex-col justify-between shrink-0">
                <div>
                    {/* App Logo & Title */}
                    <div className="flex items-center gap-3 px-2 py-3 mb-6 border-b border-slate-800">
                        <div className="w-9 h-9 rounded-xl bg-dauria-pine flex items-center justify-center font-bold bg-dauria-pine text-lg shadow-lg shadow-emerald-500/20">
                            D
                        </div>
                        <div>
                            <h1 className="font-bold text-slate-900 text-base tracking-wide leading-tight">Dauria</h1>
                            <span className="text-xs text-emerald-400 font-medium">Sorting Hub Portal</span>
                        </div>
                    </div>

                    {/* Navigation Links (Only 2 Tabs) */}
                    <nav className="space-y-1">
                        <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            Menu Utama
                        </div>
                        
                        {/* Tab 1: Dashboard */}
                        <Link
                            href="/sortinghub/verifikasi"
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                                currentTab === 'dashboard'
                                    ? 'bg-dauria-pine text-white shadow-md shadow-emerald-950/40 font-semibold'
                                    : 'text-slate-700 hover:text-emerald-400 hover:text-slate-10-00'
                            }`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                            </svg>
                            <span>Dashboard</span>
                        </Link>

                        {/* Tab 2: Input Data */}
                        <Link
                            href="/sortinghub/pendataan"
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                                currentTab === 'input'
                                    ? 'bg-dauria-pine text-white shadow-md shadow-emerald-950/40 font-semibold'
                                    : 'text-slate-700 hover:text-emerald-400 hover:text-slate-10-00'
                            }`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            <span>Input Data</span>
                        </Link>
                    </nav>
                </div>

                {/* Profile Footer */}
                <div className="pt-4 mt-6 border-t border-slate-300 flex items-center gap-3 px-2">
                    <div className="w-9 h-9 rounded-full bg-dauria-pine border border-slate-300 flex items-center justify-center font-bold text-white  text-sm">
                        SH
                    </div>
                    <div className="overflow-hidden">
                        <p className="text-sm font-semibold text-slate-600 truncate">{auth?.user?.name}</p>
                        <p className="text-xs text-slate-500 truncate">{auth?.user?.email}</p>
                    </div>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs px-3 py-1.5 rounded-lg transition-all border border-emerald-600 flex items-center space-x-1.5 font-medium shadow-xs"
                    >
                        <svg className="w-3.5 h-3.5 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="1.75">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l3 3m0 0l-3 3m3-3H2.25" />
                        </svg>
                        <span>Keluar</span>
                    </Link>
                </div>
            </aside>

            {/* Content Area */}
            <main className="flex-1 p-4 md:p-6 bg-dauria-cream overflow-y-auto">
                {children}
            </main>
        </div>
    );
}
