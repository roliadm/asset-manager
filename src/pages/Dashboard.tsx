import { useMemo } from 'react';
import { useAssets } from '../hooks/useAssets';
import {
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';
import { AlertTriangle, CheckCircle, Package, Monitor, Briefcase, ShieldAlert } from 'lucide-react';
import { parseISO, isPast, addDays, isBefore } from 'date-fns';

const COLORS_PIE = ['#8b5cf6', '#3b82f6', '#ec4899']; // Purple, Blue, Pink

export const Dashboard = () => {
    const { assets } = useAssets();

    const stats = useMemo(() => {
        const total = assets.length;
        const assigned = assets.filter(a => a.state === 'Assegnato').length;
        const inStock = assets.filter(a => a.state === 'Giacenza').length;
        const inLab = assets.filter(a => a.isLaboratory).length;

        // Warranty logic
        const today = new Date();
        const expiringSoonThreshold = addDays(today, 30);

        const expiringSoon = assets.filter(a => {
            if (!a.warrantyExpiration) return false;
            const date = parseISO(a.warrantyExpiration);
            return !isPast(date) && isBefore(date, expiringSoonThreshold);
        });

        const expired = assets.filter(a => {
            if (!a.warrantyExpiration) return false;
            return isPast(parseISO(a.warrantyExpiration));
        });

        return { total, assigned, inStock, inLab, expiringSoon: expiringSoon.length, expired: expired.length, expiringList: expiringSoon };
    }, [assets]);

    const companyData = useMemo(() => {
        const counts: Record<string, number> = {};
        assets.forEach(a => {
            counts[a.company] = (counts[a.company] || 0) + 1;
        });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [assets]);

    const typeData = useMemo(() => {
        const counts: Record<string, number> = {};
        assets.forEach(a => {
            counts[a.type] = (counts[a.type] || 0) + 1;
        });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [assets]);

    const osData = useMemo(() => {
        const counts: Record<string, number> = {};
        assets.forEach(a => {
            counts[a.os] = (counts[a.os] || 0) + 1;
        });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [assets]);

    return (
        <div className="space-y-6">

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-6">

                {/* Company Distribution (Dark Card) */}
                <div className="bg-[#1e293b] p-5 rounded-2xl border border-white/5 shadow-xl relative overflow-hidden group hover:border-purple-500/30 transition-all">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Briefcase className="w-24 h-24 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2 text-slate-200 flex items-center gap-2">
                        <div className="w-1 h-5 bg-purple-500 rounded-full" />
                        Distribuzione per Azienda
                    </h3>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={companyData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    stroke="none"
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {companyData.map((_entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS_PIE[index % COLORS_PIE.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f1f5f9' }}
                                    itemStyle={{ color: '#f1f5f9' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    {/* Custom Legend */}
                    <div className="flex justify-center gap-4 text-xs mt-[-20px]">
                        {companyData.map((entry, i) => (
                            <div key={entry.name} className="flex items-center gap-1.5 text-slate-400">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS_PIE[i % COLORS_PIE.length] }} />
                                {entry.name}: <span className="text-white font-bold">{entry.value}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Type Distribution */}
                <div className="bg-[#1e293b] p-5 rounded-2xl border border-white/5 shadow-xl relative overflow-hidden hover:border-blue-500/30 transition-all">
                    <h3 className="text-lg font-semibold mb-4 text-slate-200 flex items-center gap-2">
                        <div className="w-1 h-5 bg-blue-500 rounded-full" />
                        Tipologia Asset
                    </h3>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={typeData}>
                                <XAxis dataKey="name" stroke="#cbd5e1" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f1f5f9' }} />
                                <Bar dataKey="value" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={50} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* OS Distribution */}
                <div className="bg-[#1e293b] p-5 rounded-2xl border border-white/5 shadow-xl relative overflow-hidden hover:border-indigo-500/30 transition-all">
                    <h3 className="text-lg font-semibold mb-4 text-slate-200 flex items-center gap-2">
                        <div className="w-1 h-5 bg-indigo-500 rounded-full" />
                        Sistema Operativo
                    </h3>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={osData} layout="vertical">
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" stroke="#cbd5e1" fontSize={11} width={80} tickLine={false} axisLine={false} />
                                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f1f5f9' }} />
                                <Bar dataKey="value" fill="#818cf8" radius={[0, 4, 4, 0]} barSize={20} background={{ fill: 'rgba(255,255,255,0.05)' }} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Warranty Widget (Right Side) */}
                <div className="bg-[#1e293b] p-0 rounded-2xl border border-white/5 shadow-xl flex flex-col h-[320px] lg:col-span-3 xl:col-span-1">
                    <div className="p-4 border-b border-white/5 bg-[#0f172a]/50">
                        <h3 className="text-lg font-semibold text-orange-400 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5" />
                            Garanzie in Scadenza
                        </h3>
                        <p className="text-xs text-slate-500">Prossimi 30 giorni</p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
                        {stats.expiringList.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-slate-500 text-sm">
                                <CheckCircle className="w-8 h-8 mb-2 opacity-50" />
                                Nessuna scadenza imminente
                            </div>
                        ) : (
                            stats.expiringList.map(asset => (
                                <div key={asset.id} className="bg-[#0f172a] p-3 rounded-lg border border-orange-500/20 hover:border-orange-500/50 transition-colors group">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-bold text-slate-200 text-sm">{asset.hostname}</p>
                                            <p className="text-xs text-slate-500">{asset.model}</p>
                                        </div>
                                        <span className="text-xs font-mono text-orange-400 bg-orange-500/10 px-2 py-1 rounded">
                                            {asset.warrantyExpiration}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* KPI Row (Colorful) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-[#1e293b] p-5 rounded-2xl border border-white/5 shadow-lg flex items-center gap-4 relative overflow-hidden group">
                    <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Monitor className="w-20 h-20" />
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white">
                        <Monitor className="w-7 h-7" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-400">Totale Asset</p>
                        <p className="text-3xl font-bold text-white">{stats.total}</p>
                    </div>
                </div>

                <div className="bg-[#1e293b] p-5 rounded-2xl border border-white/5 shadow-lg flex items-center gap-4 relative overflow-hidden group">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-green-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white">
                        <CheckCircle className="w-7 h-7" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-400">Assegnati</p>
                        <p className="text-3xl font-bold text-emerald-400">{stats.assigned}</p>
                    </div>
                </div>

                <div className="bg-[#1e293b] p-5 rounded-2xl border border-white/5 shadow-lg flex items-center gap-4 relative overflow-hidden group">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center shadow-lg shadow-slate-500/20 text-white">
                        <Package className="w-7 h-7" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-400">In Giacenza</p>
                        <p className="text-3xl font-bold text-green-400">{stats.inStock}</p>
                    </div>
                </div>

                <div className="bg-[#1e293b] p-5 rounded-2xl border border-white/5 shadow-lg flex items-center gap-4 relative overflow-hidden group">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-600 to-red-600 flex items-center justify-center shadow-lg shadow-red-500/20 text-white">
                        <ShieldAlert className="w-7 h-7" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-400">Garanzie Scadute</p>
                        <p className="text-3xl font-bold text-red-500">{stats.expired}</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
