import { useState, useMemo } from 'react';
import { useAssets } from '../hooks/useAssets';
import { AssetModal } from '../components/AssetModal';
import type { Asset, Intervention as InterventionType } from '../types/asset';
import { Search, Filter, Edit2, Trash2, ChevronDown, Check, X, Wrench, FileText, Plus } from 'lucide-react';
import { cn, formatLocalId } from '../lib/utils';
import { exportToCSV, generateAssetPDF } from '../utils/exporters';

export const Inventory = () => {
    const { assets, updateAsset, deleteAsset, addAsset, importAssets } = useAssets();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
    const [interventionAsset, setInterventionAsset] = useState<Asset | null>(null);
    const [newIntervention, setNewIntervention] = useState<{
        date: string;
        technician: string;
        description: string;
        type: 'Hardware' | 'Software' | 'Altro';
    }>({
        date: new Date().toISOString().split('T')[0],
        technician: '',
        description: '',
        type: 'Hardware'
    });

    // Filter States
    const [filters, setFilters] = useState({
        type: '',
        company: '',
        os: '',
        state: '',
    });

    const uniqueValues = useMemo(() => ({
        types: Array.from(new Set(assets.map(a => a.type))),
        companies: Array.from(new Set(assets.map(a => a.company))),
        os: Array.from(new Set(assets.map(a => a.os))),
        states: Array.from(new Set(assets.map(a => a.state))),
    }), [assets]);

    const filteredAssets = useMemo(() => {
        return assets.filter(asset => {
            const matchesSearch =
                asset.hostname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                asset.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                String(asset.localId).includes(searchTerm) ||
                asset.cespite.includes(searchTerm);

            const matchesType = !filters.type || asset.type === filters.type;
            const matchesCompany = !filters.company || asset.company === filters.company;
            const matchesOS = !filters.os || asset.os === filters.os;
            const matchesState = !filters.state || asset.state === filters.state;

            return matchesSearch && matchesType && matchesCompany && matchesOS && matchesState;
        });
    }, [assets, searchTerm, filters]);

    const handleEdit = (asset: Asset) => {
        setEditingAsset(asset);
        setIsModalOpen(true);
    };

    const handleDelete = (id: string) => {
        if (confirm('Sei sicuro di voler eliminare questo asset?')) {
            deleteAsset(id);
        }
    };

    const handleSave = (assetData: Asset | Omit<Asset, 'id'>) => {
        if (editingAsset) {
            updateAsset((assetData as Asset).id, assetData);
        } else {
            addAsset(assetData as Omit<Asset, 'id'>);
        }
        setIsModalOpen(false); // Close Modal on save
    };

    const handleAddIntervention = () => {
        if (!interventionAsset) return;
        if (!newIntervention.description || !newIntervention.technician) {
            alert('Compila descrizione e tecnico');
            return;
        }

        const intervention: InterventionType = {
            id: self.crypto.randomUUID(),
            ...newIntervention
        };

        const updatedInterventions = [...(interventionAsset.interventions || []), intervention];
        updateAsset(interventionAsset.id, { interventions: updatedInterventions });

        // Update local state to reflect change immediately in modal
        setInterventionAsset({ ...interventionAsset, interventions: updatedInterventions });

        setNewIntervention({
            date: new Date().toISOString().split('T')[0],
            technician: '',
            description: '',
            type: 'Hardware'
        });
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (evt) => {
                const text = evt.target?.result as string;
                try {
                    const rows = text.split('\n').slice(1);
                    const newAssets: Asset[] = rows.filter(r => r.trim()).map(row => {
                        const vals = row.split(',').map(s => s.replace(/^"|"$/g, '').trim());
                        if (vals.length < 10) return null;
                        return {
                            id: vals[0],
                            localId: parseInt(vals[0]) || 0, // Fallback if missing
                            hostname: vals[1],
                            cespite: vals[2],
                            type: vals[3] as any,
                            brand: vals[4] as any,
                            model: vals[5],
                            serialNumber: vals[6],
                            os: vals[7] as any,
                            company: vals[8] as any,
                            user: vals[9],
                            state: vals[10] as any,
                            warrantyExpiration: vals[11],
                            isAD: vals[12] === 'Yes',
                            isIvanti: vals[13] === 'Yes',
                            isLaboratory: vals[14] === 'Yes',
                            notes: vals[15],
                            interventions: []
                        } as Asset;
                    }).filter(Boolean) as Asset[];

                    if (confirm(`Trovati ${newAssets.length} asset. Sovrascrivere?`)) {
                        importAssets(newAssets);
                    }
                } catch (err) {
                    alert('Errore importazione');
                }
            };
            reader.readAsText(file);
        }
    };


    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    Inventario Asset
                    <span className="text-sm font-normal text-slate-500 bg-[#1e293b] px-3 py-1 rounded-full border border-white/5">
                        {filteredAssets.length} di {assets.length} asset
                    </span>
                </h2>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => {
                            setEditingAsset(null);
                            setIsModalOpen(true);
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-all shadow-lg shadow-blue-500/25"
                    >
                        <Plus className="w-4 h-4" /> Nuovo Asset
                    </button>
                    <button onClick={() => exportToCSV(assets)} className="flex items-center gap-2 px-4 py-2 bg-[#1e293b] hover:bg-[#334155] text-slate-300 rounded-lg text-sm font-medium transition-all border border-white/5">
                        <Filter className="w-4 h-4" /> Export CSV
                    </button>
                    <label className="flex items-center gap-2 px-4 py-2 bg-[#1e293b] hover:bg-[#334155] text-slate-300 rounded-lg text-sm font-medium transition-all border border-white/5 cursor-pointer">
                        <Filter className="w-4 h-4" /> Import CSV
                        <input type="file" accept=".csv" className="hidden" onChange={handleImport} />
                    </label>
                </div>
            </div>

            {/* Filters Bar & Search */}
            <div className="bg-[#1e293b] p-4 rounded-xl border border-white/5 shadow-lg space-y-4">
                <div className="relative">
                    <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Cerca per qualsiasi campo... (Hostname, Utente, ID, Cespite)"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-[#0f172a] text-slate-200 pl-10 pr-4 py-2.5 rounded-lg border border-slate-700/50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 outline-none transition-all placeholder:text-slate-500"
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="relative">
                        <label className="absolute -top-2 left-3 bg-[#1e293b] px-1 text-[10px] font-semibold text-slate-400">Tipo</label>
                        <div className="relative">
                            <select
                                className="w-full bg-[#0f172a] text-slate-300 px-3 py-2.5 rounded-lg border border-slate-700/50 appearance-none focus:ring-2 focus:ring-blue-500/30 outline-none text-sm"
                                value={filters.type}
                                onChange={e => setFilters({ ...filters, type: e.target.value })}
                            >
                                <option value="">Tutti i tipi</option>
                                {uniqueValues.types.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                            <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-slate-500 pointer-events-none" />
                        </div>
                    </div>

                    <div className="relative">
                        <label className="absolute -top-2 left-3 bg-[#1e293b] px-1 text-[10px] font-semibold text-slate-400">Azienda</label>
                        <div className="relative">
                            <select
                                className="w-full bg-[#0f172a] text-slate-300 px-3 py-2.5 rounded-lg border border-slate-700/50 appearance-none focus:ring-2 focus:ring-blue-500/30 outline-none text-sm"
                                value={filters.company}
                                onChange={e => setFilters({ ...filters, company: e.target.value })}
                            >
                                <option value="">Tutte le aziende</option>
                                {uniqueValues.companies.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-slate-500 pointer-events-none" />
                        </div>
                    </div>

                    <div className="relative">
                        <label className="absolute -top-2 left-3 bg-[#1e293b] px-1 text-[10px] font-semibold text-slate-400">Sistema Operativo</label>
                        <div className="relative">
                            <select
                                className="w-full bg-[#0f172a] text-slate-300 px-3 py-2.5 rounded-lg border border-slate-700/50 appearance-none focus:ring-2 focus:ring-blue-500/30 outline-none text-sm"
                                value={filters.os}
                                onChange={e => setFilters({ ...filters, os: e.target.value })}
                            >
                                <option value="">Tutti i S/O</option>
                                {uniqueValues.os.map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                            <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-slate-500 pointer-events-none" />
                        </div>
                    </div>

                    <div className="relative">
                        <label className="absolute -top-2 left-3 bg-[#1e293b] px-1 text-[10px] font-semibold text-slate-400">Stato</label>
                        <div className="relative">
                            <select
                                className="w-full bg-[#0f172a] text-slate-300 px-3 py-2.5 rounded-lg border border-slate-700/50 appearance-none focus:ring-2 focus:ring-blue-500/30 outline-none text-sm"
                                value={filters.state}
                                onChange={e => setFilters({ ...filters, state: e.target.value })}
                            >
                                <option value="">Tutti gli stati</option>
                                {uniqueValues.states.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                            <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-slate-500 pointer-events-none" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Dark Data Table */}
            <div className="bg-[#1e293b] rounded-xl border border-white/5 shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-[#0f172a]/80 text-[#94a3b8] text-xs font-bold uppercase tracking-wider border-b border-slate-700/50">
                                <th className="p-4">
                                    <div className="flex items-center gap-1">Local ID</div>
                                </th>
                                <th className="p-4">Cespite</th>
                                <th className="p-4">Hostname</th>
                                <th className="p-4">Tipo</th>
                                <th className="p-4">Brand / Modello</th>
                                <th className="p-4">OS</th>
                                <th className="p-4">Azienda / Utente</th>
                                <th className="p-4 text-center">Stato</th>
                                <th className="p-4 text-center">AD</th>
                                <th className="p-4 text-center">Ivanti</th>
                                <th className="p-4 text-center">Lab</th>
                                <th className="p-4 text-right">Azioni</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700/30 text-sm text-slate-300">
                            {filteredAssets.length === 0 ? (
                                <tr>
                                    <td colSpan={12} className="p-8 text-center text-slate-500 italic">
                                        Nessun asset corrispondente ai filtri.
                                    </td>
                                </tr>
                            ) : (
                                filteredAssets.map((asset, idx) => (
                                    <tr
                                        key={asset.id}
                                        className={cn(
                                            "hover:bg-slate-700/20 transition-colors group",
                                            idx % 2 === 0 ? 'bg-transparent' : 'bg-slate-800/20'
                                        )}
                                    >
                                        <td className="p-4 font-mono text-blue-400 font-semibold">
                                            {formatLocalId(asset.localId)}
                                        </td>
                                        <td className="p-4 text-slate-400">{asset.cespite}</td>
                                        <td className="p-4 font-medium text-white">{asset.hostname}</td>
                                        <td className="p-4">{asset.type}</td>
                                        <td className="p-4">
                                            <div className="text-white">{asset.brand}</div>
                                            <div className="text-xs text-slate-500">{asset.model}</div>
                                        </td>
                                        <td className="p-4">
                                            <span className="text-xs px-2 py-0.5 rounded bg-slate-700 text-slate-300 border border-slate-600">
                                                {asset.os}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="text-white font-medium">{asset.company}</div>
                                            <div className="text-xs text-slate-400">{asset.user}</div>
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className={cn(
                                                "px-2 py-1 rounded-full text-xs font-bold border",
                                                asset.state === 'Assegnato' && "bg-green-900/30 text-green-400 border-green-500/30",
                                                asset.state === 'Giacenza' && "bg-blue-900/30 text-blue-400 border-blue-500/30",
                                                asset.state === 'Riparazione' && "bg-orange-900/30 text-orange-400 border-orange-500/30",
                                                asset.state === 'Ritirato' && "bg-red-900/30 text-red-400 border-red-500/30",
                                            )}>
                                                {asset.state}
                                            </span>
                                        </td>

                                        {/* Status Checkboxes Visuals */}
                                        <td className="p-4 text-center">
                                            {asset.isAD
                                                ? <Check className="w-4 h-4 text-green-500 mx-auto" />
                                                : <X className="w-4 h-4 text-slate-600 mx-auto" />}
                                        </td>
                                        <td className="p-4 text-center">
                                            {asset.isIvanti
                                                ? <Check className="w-4 h-4 text-green-500 mx-auto" />
                                                : <X className="w-4 h-4 text-slate-600 mx-auto" />}
                                        </td>
                                        <td className="p-4 text-center">
                                            {asset.isLaboratory
                                                ? <Check className="w-4 h-4 text-green-500 mx-auto" />
                                                : <X className="w-4 h-4 text-slate-600 mx-auto" />}
                                        </td>

                                        <td className="p-4 text-right">
                                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="p-2 hover:bg-green-500/20 text-slate-400 hover:text-green-400 rounded-lg transition-colors" title="Scarica PDF" onClick={() => generateAssetPDF(asset)}>
                                                    <FileText className="w-4 h-4" />
                                                </button>
                                                <button className="p-2 hover:bg-purple-500/20 text-slate-400 hover:text-purple-400 rounded-lg transition-colors" title="Interventi" onClick={() => setInterventionAsset(asset)}>
                                                    <Wrench className="w-4 h-4" />
                                                </button>
                                                <button className="p-2 hover:bg-blue-500/20 text-slate-400 hover:text-blue-400 rounded-lg transition-colors" title="Modifica" onClick={() => handleEdit(asset)}>
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button className="p-2 hover:bg-red-500/20 text-slate-400 hover:text-red-400 rounded-lg transition-colors" title="Elimina" onClick={() => handleDelete(asset.id)}>
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 border-t border-slate-700/50 bg-[#0f172a]/50 text-xs text-slate-500 text-right">
                    Showing {filteredAssets.length} records
                </div>
            </div>

            {/* Interventions Modal */}
            {interventionAsset && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-[#1e293b] rounded-xl shadow-2xl w-full max-w-2xl border border-white/10 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-white/5 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <Wrench className="w-5 h-5 text-blue-400" />
                                Scheda Interventi: {interventionAsset.hostname}
                            </h3>
                            <button onClick={() => setInterventionAsset(null)} className="text-slate-400 hover:text-white transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4">
                            {/* Add New Intervention Form */}
                            <div className="bg-[#0f172a] p-4 rounded-lg border border-white/5 space-y-3">
                                <h4 className="text-sm font-semibold text-slate-300">Nuovo Intervento</h4>
                                <div className="grid grid-cols-2 gap-3">
                                    <input
                                        type="date"
                                        className="bg-[#1e293b] text-white px-3 py-2 rounded-lg border border-slate-600 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newIntervention.date}
                                        onChange={e => setNewIntervention({ ...newIntervention, date: e.target.value })}
                                    />
                                    <select
                                        className="bg-[#1e293b] text-white px-3 py-2 rounded-lg border border-slate-600 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newIntervention.type}
                                        onChange={e => setNewIntervention({ ...newIntervention, type: e.target.value as any })}
                                    >
                                        <option value="Hardware">Hardware</option>
                                        <option value="Software">Software</option>
                                        <option value="Altro">Altro</option>
                                    </select>
                                    <input
                                        type="text"
                                        placeholder="Tecnico"
                                        className="bg-[#1e293b] text-white px-3 py-2 rounded-lg border border-slate-600 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newIntervention.technician}
                                        onChange={e => setNewIntervention({ ...newIntervention, technician: e.target.value })}
                                    />
                                </div>
                                <textarea
                                    placeholder="Descrizione intervento..."
                                    className="w-full bg-[#1e293b] text-white px-3 py-2 rounded-lg border border-slate-600 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                    rows={3}
                                    value={newIntervention.description}
                                    onChange={e => setNewIntervention({ ...newIntervention, description: e.target.value })}
                                />
                                <button
                                    onClick={handleAddIntervention}
                                    className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors"
                                >
                                    Aggiungi Intervento
                                </button>
                            </div>

                            {/* History List */}
                            <div className="space-y-2">
                                <h4 className="text-sm font-semibold text-slate-300">Storico ({interventionAsset.interventions?.length || 0})</h4>
                                {(!interventionAsset.interventions || interventionAsset.interventions.length === 0) ? (
                                    <p className="text-slate-500 text-sm italic">Nessun intervento registrato.</p>
                                ) : (
                                    [...(interventionAsset.interventions)].reverse().map((int) => (
                                        <div key={int.id} className="bg-[#0f172a]/50 p-3 rounded-lg border border-white/5 flex gap-3">
                                            <div className={cn(
                                                "w-1 rounded-full self-stretch",
                                                int.type === 'Hardware' ? "bg-red-500" :
                                                    int.type === 'Software' ? "bg-blue-500" : "bg-purple-500"
                                            )} />
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start mb-1">
                                                    <span className="text-white font-medium text-sm">{int.date}</span>
                                                    <span className="text-xs text-slate-500">{int.technician}</span>
                                                </div>
                                                <p className="text-slate-300 text-sm">{int.description}</p>
                                                <span className="inline-block mt-2 text-[10px] text-slate-500 px-1.5 py-0.5 bg-[#1e293b] rounded border border-white/5">
                                                    {int.type}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <AssetModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                initialData={editingAsset}
                existingLocalIds={assets.map(a => a.localId)}
            />
        </div>
    );
};
