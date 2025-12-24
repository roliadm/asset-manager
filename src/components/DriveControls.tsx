import { Cloud, Download, Upload, Loader2, Check, AlertCircle } from 'lucide-react';
import { useGoogleDrive } from '../hooks/useGoogleDrive';
import { useAssets } from '../hooks/useAssets';

export const DriveControls = () => {
    const { assets, importAssets } = useAssets();
    const { login, loadFromSheet, saveToSheet, isAuthenticated, isLoading, status } = useGoogleDrive(assets, importAssets);

    if (!isAuthenticated) {
        return (
            <button
                onClick={() => login()}
                className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 hover:bg-gray-50 rounded-lg text-sm font-medium transition-colors border border-gray-200 shadow-sm"
            >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-4 h-4" alt="Google" />
                Connetti Google
            </button>
        );
    }

    return (
        <div className="flex items-center gap-2">
            {/* Sync Controls */}
            <div className="flex items-center bg-[#1e293b] rounded-lg border border-white/5 p-1 gap-1">
                <button
                    onClick={loadFromSheet}
                    disabled={isLoading}
                    className="p-1.5 hover:bg-white/10 rounded-md text-slate-300 hover:text-white transition-colors"
                    title="Scarica dati dal Cloud (Pull)"
                >
                    <Download className={`w-4 h-4 ${isLoading ? 'animate-bounce' : ''}`} />
                </button>

                <div className="w-px h-4 bg-white/10" />

                <button
                    onClick={saveToSheet}
                    disabled={isLoading}
                    className="p-1.5 hover:bg-white/10 rounded-md text-slate-300 hover:text-white transition-colors"
                    title="Salva dati sul Cloud (Push)"
                >
                    <Upload className="w-4 h-4" />
                </button>
            </div>

            {/* Status Indicator */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/10 rounded-lg border border-blue-500/20">
                {isLoading ? (
                    <>
                        <Loader2 className="w-3 h-3 text-blue-400 animate-spin" />
                        <span className="text-[10px] text-blue-400 font-medium">Syncing...</span>
                    </>
                ) : status === 'success' ? (
                    <>
                        <Check className="w-3 h-3 text-green-400" />
                        <span className="text-[10px] text-green-400 font-medium">Synced</span>
                    </>
                ) : status === 'error' ? (
                    <>
                        <AlertCircle className="w-3 h-3 text-red-500" />
                        <span className="text-[10px] text-red-400 font-medium">Error</span>
                    </>
                ) : (
                    <>
                        <Cloud className="w-3 h-3 text-slate-400" />
                        <span className="text-[10px] text-slate-400 font-medium">Cloud Pronto</span>
                    </>
                )}
            </div>
        </div>
    );
};
