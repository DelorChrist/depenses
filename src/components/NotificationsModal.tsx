import { AlertTriangle, Bell, CalendarCheck, CheckCircle2, X } from 'lucide-react';
import { formatCurrency, formatMonthLabel } from '../utils/calculations';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeMonth: string;
  monthlyTotal: number;
  monthlyBudget: number | null;
  expenseCount: number;
}

export function NotificationsModal({
  isOpen,
  onClose,
  activeMonth,
  monthlyTotal,
  monthlyBudget,
  expenseCount,
}: NotificationsModalProps) {
  if (!isOpen) return null;

  const budgetRatio =
    monthlyBudget && monthlyBudget > 0 ? monthlyTotal / monthlyBudget : 0;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl p-5 sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600/20 text-blue-400">
              <Bell className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2
              id="notifications-modal-title"
              className="text-lg font-bold text-white"
            >
              Notifications
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {monthlyBudget && budgetRatio >= 1 && (
            <div className="flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-3.5">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-red-400"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-red-200">
                  Plafond mensuel dépassé
                </p>
                <p className="mt-0.5 text-xs text-red-300/90">
                  Vous avez dépensé {formatCurrency(monthlyTotal)} sur un plafond de{' '}
                  {formatCurrency(monthlyBudget)}.
                </p>
              </div>
            </div>
          )}

          {monthlyBudget && budgetRatio >= 0.8 && budgetRatio < 1 && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-amber-400"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-amber-200">
                  Plafond bientôt atteint ({Math.round(budgetRatio * 100)}%)
                </p>
                <p className="mt-0.5 text-xs text-amber-300/90">
                  {formatCurrency(monthlyTotal)} dépensés sur {formatCurrency(monthlyBudget)}.
                </p>
              </div>
            </div>
          )}

          {monthlyBudget && budgetRatio < 0.8 && (
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-emerald-200">
                  Budget maîtrisé ({Math.round(budgetRatio * 100)}%)
                </p>
                <p className="mt-0.5 text-xs text-emerald-300/90">
                  Reste disponible ce mois :{' '}
                  {formatCurrency(Math.max(0, monthlyBudget - monthlyTotal))}.
                </p>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-slate-900/60 p-3.5">
            <CalendarCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-blue-400"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-white">
                Réinitialisation mensuelle automatique
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Période active : {formatMonthLabel(activeMonth)} ({expenseCount}{' '}
                {expenseCount > 1 ? 'dépenses' : 'dépense'}). Le total repartira à 0 FCFA le 1er du mois prochain.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
