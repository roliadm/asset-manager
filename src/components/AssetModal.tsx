import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Asset } from '../types/asset';

interface AssetModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (asset: Omit<Asset, 'id'> | Asset) => void;
    initialData?: Asset | null;
}

export const AssetModal = ({ isOpen, onClose, onSave, initialData, existingLocalIds = [] }: AssetModalProps & { existingLocalIds?: number[] }) => {
    const [formData, setFormData] = useState<Partial<Asset>>({
        localId: undefined,
        cespite: '',
        hostname: '',
        type: 'Laptop',
        brand: 'HP',
        model: '',
        serialNumber: '',
        os: 'W10',
        company: 'Menarini Biotech',
        user: '',
        state: 'Assegnato',
        warrantyExpiration: '',
        isAD: true,
        isIvanti: true,
        isLaboratory: false,
        notes: ''
    });

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData({
                localId: undefined, // Let user input
                cespite: '',
                hostname: '',
                type: 'Laptop',
                brand: 'HP',
                model: '',
                serialNumber: '',
                os: 'W10',
                company: 'Menarini Biotech',
                user: '',
                state: 'Assegnato',
                warrantyExpiration: '',
                isAD: true,
                isIvanti: true,
                isLaboratory: false,
                notes: ''
            });
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Manual ID Validation
        if (!formData.localId) {
            alert("Il Local ID è obbligatorio");
            return;
        }

        const idToCheck = Number(formData.localId);

        // Check for duplicates (exclude current asset if editing)
        const isDuplicate = existingLocalIds.includes(idToCheck) &&
            (!initialData || initialData.localId !== idToCheck);

        if (isDuplicate) {
            alert(`Attenzione! Il Local ID ${idToCheck} è già assegnato ad un altro asset.`);
            return;
        }

        onSave({ ...formData, localId: idToCheck } as Asset);
        onClose();
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">
                        {initialData ? 'Modifica Asset' : 'Nuovo Asset'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                        {/* Identity */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-gray-900 border-b pb-2">Identificazione</h3>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Local ID <span className="text-red-500">*</span></label>
                                <input
                                    required
                                    type="number"
                                    name="localId"
                                    placeholder="Es. 3648"
                                    value={formData.localId || ''}
                                    onChange={handleChange}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2 text-gray-900 bg-white"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Hostname</label>
                                <input required name="hostname" value={formData.hostname} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2 text-gray-900 bg-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Cespite</label>
                                <input name="cespite" value={formData.cespite} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2 text-gray-900 bg-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Serial Number (S/N)</label>
                                <input required name="serialNumber" value={formData.serialNumber} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2 text-gray-900 bg-white" />
                            </div>
                        </div>

                        {/* Hardware */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-gray-900 border-b pb-2">Hardware</h3>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Tipo Device</label>
                                <select name="type" value={formData.type} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2 text-gray-900 bg-white">
                                    <option value="Laptop">Laptop</option>
                                    <option value="Desktop">Desktop</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Marca</label>
                                <select name="brand" value={formData.brand} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2 text-gray-900 bg-white">
                                    <option value="HP">HP</option>
                                    <option value="Dell">Dell</option>
                                    <option value="Lenovo">Lenovo</option>
                                    <option value="Apple">Apple</option>
                                    <option value="Altro">Altro</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Modello</label>
                                <input required name="model" value={formData.model} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2 text-gray-900 bg-white" />
                            </div>
                        </div>

                        {/* Assignment */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-gray-900 border-b pb-2">Assegnazione</h3>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Azienda</label>
                                <select name="company" value={formData.company} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2 text-gray-900 bg-white">
                                    <option value="Menarini Biotech">Menarini Biotech</option>
                                    <option value="Menarini Ricerche">Menarini Ricerche</option>
                                    <option value="PEFS">PEFS</option>
                                    <option value="Altro">Altro</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Utente</label>
                                <input name="user" value={formData.user} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2 text-gray-900 bg-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Stato</label>
                                <select name="state" value={formData.state} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2 text-gray-900 bg-white">
                                    <option value="Assegnato">Assegnato</option>
                                    <option value="Giacenza">Giacenza</option>
                                    <option value="Riparazione">Riparazione</option>
                                    <option value="Ritirato">Ritirato</option>
                                </select>
                            </div>
                        </div>

                        {/* Software & Config */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-gray-900 border-b pb-2">Configurazione</h3>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Sistema Operativo</label>
                                <select name="os" value={formData.os} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2 text-gray-900 bg-white">
                                    <option value="W10">Windows 10</option>
                                    <option value="W10 LTSC">Windows 10 LTSC</option>
                                    <option value="W11">Windows 11</option>
                                    <option value="W11 LTSC">Windows 11 LTSC</option>
                                    <option value="W7">Windows 7</option>
                                    <option value="Linux">Linux</option>
                                    <option value="MacOS">MacOS</option>
                                </select>
                            </div>
                            <div className="flex items-center gap-4 mt-8">
                                <label className="flex items-center gap-2 text-sm text-gray-700">
                                    <input type="checkbox" name="isAD" checked={formData.isAD} onChange={handleChange} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                    Active Directory
                                </label>
                                <label className="flex items-center gap-2 text-sm text-gray-700">
                                    <input type="checkbox" name="isIvanti" checked={formData.isIvanti} onChange={handleChange} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                    Ivanti
                                </label>
                                <label className="flex items-center gap-2 text-sm text-gray-700">
                                    <input type="checkbox" name="isLaboratory" checked={formData.isLaboratory} onChange={handleChange} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                    Laboratorio
                                </label>
                            </div>
                        </div>

                        {/* Warranty */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-gray-900 border-b pb-2">Garanzia e Note</h3>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Scadenza Garanzia</label>
                                <input type="date" name="warrantyExpiration" value={formData.warrantyExpiration} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2 text-gray-900 bg-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Ultimo Intervento / Note</label>
                                <textarea name="notes" rows={3} value={formData.notes} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2 text-gray-900 bg-white" placeholder="Note manutenzione..." />
                            </div>
                        </div>

                    </div>

                    <div className="pt-6 border-t border-gray-100 flex justify-end gap-3">
                        <button type="button" onClick={onClose} className="px-5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            Annulla
                        </button>
                        <button type="submit" className="px-5 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-lg shadow-blue-500/30">
                            Salva Asset
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
