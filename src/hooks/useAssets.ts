import { useState, useEffect } from 'react';
import { initialAssets } from '../types/asset';
import type { Asset } from '../types/asset';

const STORAGE_KEY = 'asset_manager_data';

export const useAssets = () => {
    const [assets, setAssets] = useState<Asset[]>(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            let parsed = stored ? JSON.parse(stored) : initialAssets;

            // Migration: Ensure all assets have a localId and interventions array
            let maxId = 0;
            // First pass to find max existing localId
            parsed.forEach((a: any) => {
                if (a.localId && typeof a.localId === 'number' && a.localId > maxId) {
                    maxId = a.localId;
                }
            });
            if (maxId === 0) maxId = 1000; // Start directly from 1000 if no IDs exist

            parsed = parsed.map((a: any) => {
                if (!a.localId) {
                    maxId++;
                    return { ...a, localId: maxId, interventions: a.interventions || [] };
                }
                return { ...a, interventions: a.interventions || [] };
            });

            return parsed;
        } catch (e) {
            console.error("Failed to load assets from local storage", e);
            return initialAssets;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(assets));
        } catch (e) {
            console.error("Failed to save assets to local storage", e);
        }
    }, [assets]);

    const addAsset = (asset: Omit<Asset, 'id'>) => {
        // Generate new Local ID if not provided: max(existing) + 1
        // Note: The modal now provides the localId validation, so we should respect it if passed.
        let nextLocalId = asset.localId;
        if (!nextLocalId) {
            const maxLocalId = assets.reduce((max, a) => (a.localId > max ? a.localId : max), 0);
            nextLocalId = maxLocalId + 1;
        }

        const newAsset: Asset = {
            ...asset,
            id: self.crypto.randomUUID(),
            localId: nextLocalId,
            interventions: []
        };
        setAssets((prev) => [...prev, newAsset]);
    };

    const updateAsset = (id: string, updatedFields: Partial<Asset>) => {
        setAssets((prev) =>
            prev.map((asset) => (asset.id === id ? { ...asset, ...updatedFields } : asset))
        );
    };

    const deleteAsset = (id: string) => {
        setAssets((prev) => prev.filter((asset) => asset.id !== id));
    };

    const importAssets = (newAssets: Asset[]) => {
        setAssets(newAssets);
    };

    return { assets, addAsset, updateAsset, deleteAsset, importAssets };
};
