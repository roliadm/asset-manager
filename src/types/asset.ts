export type AssetType = 'Laptop' | 'Desktop';
export type AssetBrand = 'HP' | 'Dell' | 'Apple' | 'Lenovo' | 'Altro';
export type AssetOS = 'W7' | 'W10' | 'W10 LTSC' | 'W11' | 'W11 LTSC' | 'Linux' | 'MacOS';
export type Company = 'Menarini Biotech' | 'Menarini Ricerche' | 'PEFS' | 'Altro';
export type AssetState = 'Assegnato' | 'Giacenza' | 'Riparazione' | 'Ritirato';

export interface Intervention {
    id: string;
    date: string;
    technician: string;
    description: string;
    type: 'Hardware' | 'Software' | 'Altro';
}

export interface Asset {
    id: string; // UUID (Internal)
    localId: number; // Auto-generated ID (Visible)
    cespite: string;
    hostname: string;
    type: AssetType;
    brand: AssetBrand;
    model: string;
    serialNumber: string;
    os: AssetOS;
    company: Company;
    user: string;
    state: AssetState;
    warrantyExpiration: string; // ISO Date string YYYY-MM-DD
    isAD: boolean;
    isIvanti: boolean;
    isLaboratory: boolean;
    notes?: string;
    interventions: Intervention[];
}

export const initialAssets: Asset[] = [
    {
        id: '1',
        localId: 3648,
        cespite: '12345',
        hostname: 'RB3648BIORAD',
        type: 'Desktop',
        brand: 'HP',
        model: 'COMPAQ 6000',
        serialNumber: '5CG1234XYZ',
        os: 'W10',
        company: 'Menarini Biotech',
        user: 'Francesca Fabris',
        state: 'Assegnato',
        warrantyExpiration: '2025-12-31',
        isAD: false,
        isIvanti: false,
        isLaboratory: true,
        interventions: [],
    },
    {
        id: '2',
        localId: 4192,
        cespite: '67890',
        hostname: 'RB4192FTNIR',
        type: 'Desktop',
        brand: 'HP',
        model: 'ProDesk 600',
        serialNumber: 'JP12345',
        os: 'W10',
        company: 'Menarini Biotech',
        user: 'Daniela Meloni',
        state: 'Assegnato',
        warrantyExpiration: '2024-06-30',
        isAD: true,
        isIvanti: false,
        isLaboratory: true,
        interventions: []
    },
    {
        id: '3',
        localId: 4226,
        cespite: '99887',
        hostname: 'RB4226LAMBA',
        type: 'Desktop',
        brand: 'HP',
        model: '800 G1',
        serialNumber: 'CZC4180MB6',
        os: 'W10',
        company: 'Menarini Biotech',
        user: 'Alessandra Mariani',
        state: 'Assegnato',
        warrantyExpiration: '2024-12-30',
        isAD: true,
        isIvanti: true,
        isLaboratory: true,
        interventions: []
    }
];
