import { useRef } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  Mic,
  Plus,
  Smartphone,
  Upload,
} from 'lucide-react';
import { formatCurrency, formatMonthLabel, shiftMonthKey } from '../utils/calculations';

interface HeaderSummaryProps {
  activeMonth: string;
  monthlyTotal: number;
  expenseCount: number;
  onChangeMonth: (monthKey: string) => void;
  onOpenVoiceModal: () => void;
  onOpenNewTitle: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  canInstallPwa?: boolean;
  onInstallPwa?: () => void;
}

export function HeaderSummary({
  activeMonth,
  monthlyTotal,
  expenseCount,
  onChangeMonth,
  onOpenVoiceModal,
  onOpenNewTitle,
  onExportJson,
  onImportJson,
  canInstallPwa = false,
  onInstallPwa,
}: HeaderSummaryProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <header className="glass-card min-w-0 overflow-hidden rounded-2xl p-3.5 sm:p-6">
      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between lg:gap-5">
        {/* Identité et actions sauvegarde */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="./icons/icon-192.png"
              alt="Logo MesDepenses"
              width={44}
              height={44}
              className="h-11 w-11 rounded-xl border border-white/15 object-cover shadow-md"
            />
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                MesDepenses
              </h1>
              <p className="text-xs text-slate-400 sm:text-sm">
                Suivi mensuel rapide par titre
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {canInstallPwa && onInstallPwa && (
              <button
                type="button"
                onClick={onInstallPwa}
                title="Installer l'application"
                aria-label="Installer l'application"
                className="flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 text-xs font-semibold text-emerald-300 transition duration-200 hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Installer</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExportJson}
              title="Exporter mes données en JSON"
              aria-label="Exporter mes données en JSON"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition duration-200 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Importer une sauvegarde JSON"
              aria-label="Importer une sauvegarde JSON"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition duration-200 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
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
                }
              }}
            />
          </div>
        </div>

        {/* Sélecteur de mois + Total mensuel */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between lg:gap-6">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/60 px-2 py-1.5">
            <button
              type="button"
              onClick={() => onChangeMonth(shiftMonthKey(activeMonth, -1))}
              aria-label="Mois précédent"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-slate-300 transition duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2 px-2 text-sm font-semibold text-white sm:text-base">
              <Calendar className="h-4 w-4 text-blue-400" aria-hidden="true" />
              <span>{formatMonthLabel(activeMonth)}</span>
            </div>

            <button
              type="button"
              onClick={() => onChangeMonth(shiftMonthKey(activeMonth, 1))}
              aria-label="Mois suivant"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-slate-300 transition duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5">
            <p className="text-xs font-medium text-emerald-300">
              Total du mois ({expenseCount} {expenseCount > 1 ? 'dépenses' : 'dépense'})
            </p>
            <p className="text-2xl font-bold tracking-tight text-white">
              {formatCurrency(monthlyTotal)}
            </p>
          </div>
        </div>

        {/* Boutons d'action principaux (affichés sur tablette/desktop, barre fixe sur mobile) */}
        <div className="hidden gap-2.5 sm:flex sm:flex-row">
          <button
            type="button"
            onClick={onOpenVoiceModal}
            className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-950/50 transition duration-200 hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
            <span>Note vocale</span>
          </button>
          <button
            type="button"
            onClick={onOpenNewTitle}
            className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-950/50 transition duration-200 hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Nouveau titre</span>
          </button>
        </div>
      </div>
    </header>
  );
}
