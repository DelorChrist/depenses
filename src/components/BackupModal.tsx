import { useRef } from 'react';
import { Download, RefreshCw, Smartphone, Upload, X } from 'lucide-react';
import { BottomSheetModal } from './BottomSheetModal';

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

  return (
    <BottomSheetModal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabelledBy="backup-modal-title"
      maxWidthClass="max-w-sm"
    >
      <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-2 sm:px-6 sm:pt-5">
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

      <div className="flex flex-col gap-3 px-5 pb-6 sm:px-6">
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
    </BottomSheetModal>
  );
}
