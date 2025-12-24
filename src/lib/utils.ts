import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// Format numbers like 3648
// Format numbers like 3648
export function formatLocalId(id: number | undefined | null): string {
    if (id === undefined || id === null) return '----';
    return id.toString().padStart(4, '0');
}
