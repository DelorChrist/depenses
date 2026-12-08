import { useRef } from 'react';
import { Download, RefreshCw, Smartphone, Upload, X } from 'lucide-react';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onForceRefresh: () => void;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
}

export function BackupModal({
  isOpen,
  onClose,
  onExportJson,
  onImportJson,
  onForceRefresh,
  canInstallPwa,
  onInstallPwa,
}: BackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-t-3xl p-5 sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="backup-modal-title" className="text-lg font-bold text-white">
            Sauvegarde et application
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {canInstallPwa && (
            <button
              type="button"
              onClick={() => {
                onInstallPwa();
                onClose();
              }}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white transition hover:bg-emerald-500"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>Installer l'application</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onClose();
              onForceRefresh();
            }}
            className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-medium text-white transition hover:bg-white/10"
          >
            <RefreshCw className="h-4 w-4 text-blue-400" aria-hidden="true" />
            <span>Actualiser l'application</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onExportJson();
              onClose();
            }}
            className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-medium text-white transition hover:bg-white/10"
          >
            <Download className="h-4 w-4 text-blue-400" aria-hidden="true" />
            <span>Exporter mes données (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-medium text-white transition hover:bg-white/10"
          >
            <Upload className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Importer une sauvegarde (JSON)</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportJson(file);
                e.target.value = '';
                onClose();
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}
