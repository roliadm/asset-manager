import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Database, Monitor } from 'lucide-react';
import { cn } from '../lib/utils';

export const Layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className="flex h-screen bg-gray-50 text-gray-900 font-sans">
            <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl flex-shrink-0">
                <div className="p-6 border-b border-slate-800 flex items-center gap-3">
                    <Monitor className="w-8 h-8 text-blue-500" />
                    <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                        Asset Manager
                    </h1>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    <NavLink
                        to="/"
                        className={({ isActive }) =>
                            cn(
                                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 font-medium",
                                isActive
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50"
                                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                            )
                        }
                    >
                        <LayoutDashboard className="w-5 h-5" />
                        Dashboard
                    </NavLink>
                    <NavLink
                        to="/inventory"
                        className={({ isActive }) =>
                            cn(
                                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 font-medium",
                                isActive
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50"
                                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                            )
                        }
                    >
                        <Database className="w-5 h-5" />
                        Inventario Asset
                    </NavLink>
                </nav>
                <div className="p-4 border-t border-slate-800">
                    <div className="text-xs text-slate-500 text-center">
                        v1.0.0
                    </div>
                </div>
            </aside>
            <main className="flex-1 overflow-auto bg-gray-50/50">
                <div className="p-8 max-w-[1600px] mx-auto min-h-full">
                    {children}
                </div>
            </main>
        </div>
    );
};
