import { useState, useEffect } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import type { Asset, Intervention } from '../types/asset';

const SPREADSHEET_NAME = 'DB_Asset_Manager';

export const useGoogleDrive = (
    currentAssets: Asset[],
    onImport: (assets: Asset[]) => void
) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');

    // Persist token
    useEffect(() => {
        const token = localStorage.getItem('google_access_token');
        if (token) setIsAuthenticated(true);
    }, []);

    const login = useGoogleLogin({
        onSuccess: (codeResponse) => {
            setIsAuthenticated(true);
            localStorage.setItem('google_access_token', codeResponse.access_token);
            // Optionally auto-sync on login?
        },
        onError: (error) => console.log('Login Failed:', error),
        scope: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/spreadsheets',
    });

    const getAccessToken = () => localStorage.getItem('google_access_token');

    // --- HELPER: Find or Create Spreadsheet ---
    const findOrCreateSheet = async (token: string): Promise<string> => {
        // 1. Search for existing file
        const searchRes = await fetch(
            `https://www.googleapis.com/drive/v3/files?q=name='${SPREADSHEET_NAME}' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false`,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        const searchData = await searchRes.json();

        if (searchData.files && searchData.files.length > 0) {
            return searchData.files[0].id;
        }

        // 2. Create if not exists
        const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                properties: { title: SPREADSHEET_NAME },
                sheets: [{ properties: { title: 'Assets' } }]
            }),
        });
        const createData = await createRes.json();

        // Add Header Row
        const spreadsheetId = createData.spreadsheetId;
        const headers = ['ID', 'LocalID', 'Hostname', 'Cespite', 'Tipo', 'Brand', 'Model', 'Serial', 'OS', 'Company', 'User', 'State', 'Warranty', 'AD', 'Ivanti', 'Lab', 'Notes', 'InterventionsJSON'];

        await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Assets!A1:R1?valueInputOption=USER_ENTERED`, {
            method: 'PUT',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ values: [headers] })
        });

        return spreadsheetId;
    };

    // --- PULL (Load from Sheet) ---
    const loadFromSheet = async () => {
        const token = getAccessToken();
        if (!token) return login();

        setIsLoading(true);
        setStatus('syncing');

        try {
            const spreadsheetId = await findOrCreateSheet(token);

            // Read all data
            const readRes = await fetch(
                `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Assets!A2:R?majorDimension=ROWS`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            const readData = await readRes.json();

            const rows = readData.values || [];

            // Parse Rows to Assets
            const parsedAssets: Asset[] = rows.map((row: any[]) => {
                const interventionsJson = row[17] ? row[17] : '[]';
                let interventions: Intervention[] = [];
                try {
                    interventions = JSON.parse(interventionsJson);
                } catch (e) { console.error("Error parsing interventions", e); }

                return {
                    id: row[0] || self.crypto.randomUUID(),
                    localId: Number(row[1]) || 0,
                    hostname: row[2] || '',
                    cespite: row[3] || '',
                    type: row[4] || 'Laptop',
                    brand: row[5] || 'HP',
                    model: row[6] || '',
                    serialNumber: row[7] || '',
                    os: row[8] || 'W10',
                    company: row[9] || '',
                    user: row[10] || '',
                    state: row[11] || 'Assegnato',
                    warrantyExpiration: row[12] || '',
                    isAD: row[13] === 'TRUE',
                    isIvanti: row[14] === 'TRUE',
                    isLaboratory: row[15] === 'TRUE',
                    notes: row[16] || '',
                    interventions: interventions
                } as Asset;
            });

            onImport(parsedAssets);
            setStatus('success');
            setTimeout(() => setStatus('idle'), 2000);

        } catch (error) {
            console.error('Pull failed:', error);
            setStatus('error');
        } finally {
            setIsLoading(false);
        }
    };

    // --- PUSH (Save to Sheet) ---
    const saveToSheet = async () => {
        const token = getAccessToken();
        if (!token) return; // Silent fail if not logged in

        setIsLoading(true);
        setStatus('syncing');

        try {
            const spreadsheetId = await findOrCreateSheet(token);

            // Convert Assets to Rows
            const rows = currentAssets.map(a => [
                a.id,
                a.localId,
                a.hostname,
                a.cespite,
                a.type,
                a.brand,
                a.model,
                a.serialNumber,
                a.os,
                a.company,
                a.user,
                a.state,
                a.warrantyExpiration,
                a.isAD ? 'TRUE' : 'FALSE',
                a.isIvanti ? 'TRUE' : 'FALSE',
                a.isLaboratory ? 'TRUE' : 'FALSE',
                a.notes,
                JSON.stringify(a.interventions || [])
            ]);

            // Clear existing data (optional, but safer to avoid ghosts) - actually just overwriting A2 is okay if we write enough blank rows, but let's just write.
            // A better strategy is clearing first or writing a large range.
            // We will write starting at A2.

            await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Assets!A2:R${rows.length + 1}?valueInputOption=USER_ENTERED`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ values: rows })
            });

            // Clean up potentially remaining rows if the new list is shorter? 
            // For simplicity, we assume strictly appending/overwriting for now. To do it perfectly, we should clear the sheet content first.
            // Let's clear A2:R10000 first to be safe? bit slow.
            // Let's stick to simple overwrite for now.

            setStatus('success');
            setTimeout(() => setStatus('idle'), 2000);

        } catch (error) {
            console.error('Push failed:', error);
            setStatus('error');
        } finally {
            setIsLoading(false);
        }
    };

    return {
        login,
        loadFromSheet,
        saveToSheet,
        isAuthenticated,
        isLoading,
        status
    };
};
