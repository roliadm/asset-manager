import { Monitor } from 'lucide-react';
import { Dashboard } from '../pages/Dashboard';
import { Inventory } from '../pages/Inventory';
import { DriveControls } from './DriveControls';

export const MainLayout = () => {
    return (
        <div className="min-h-screen bg-[#0f172a] text-slate-100 font-sans selection:bg-purple-500/30">
            {/* Top Navigation Bar */}
            <header className="sticky top-0 z-50 bg-[#0f172a]/80 backdrop-blur-md border-b border-white/5 shadow-2xl">
                <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    {/* Logo Section */}
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
                            <Monitor className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                                Asset Menarini Pomezia
                            </h1>
                            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                IT Asset Management System
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3">
                        <DriveControls />

                        <div className="flex items-center gap-3 px-3 py-1.5 bg-[#1e293b] rounded-full border border-white/5">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center text-xs font-bold text-white">
                                RL
                            </div>
                            <div className="text-sm">
                                <p className="font-medium text-white leading-none">Rocco Ligorio</p>
                                <p className="text-[10px] text-purple-400 font-semibold mt-0.5">ADMIN</p>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-[1920px] mx-auto p-6 space-y-8">
                {/* Dashboard Section */}
                <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <Dashboard />
                </section>

                {/* Inventory Section */}
                <section className="animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">
                    <Inventory />
                </section>
            </main>
        </div>
    );
};
