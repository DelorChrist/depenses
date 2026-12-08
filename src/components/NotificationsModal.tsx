import {
  AlertTriangle,
  Bell,
  BellRing,
  CalendarCheck,
  CheckCircle2,
  X,
} from 'lucide-react';
import { formatCurrency, formatMonthLabel } from '../utils/calculations';
import { BottomSheetModal } from './BottomSheetModal';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeMonth: string;
  monthlyTotal: number;
  monthlyBudget: number | null;
  expenseCount: number;
  noonSupported: boolean;
  noonEnabled: boolean;
  noonPermission: NotificationPermission;
  onToggleNoonReminder: () => void;
  onTestNoonNotification: () => void;
}

export function NotificationsModal({
  isOpen,
  onClose,
  activeMonth,
  monthlyTotal,
  monthlyBudget,
  expenseCount,
  noonSupported,
  noonEnabled,
  noonPermission,
  onToggleNoonReminder,
  onTestNoonNotification,
}: NotificationsModalProps) {
  const budgetRatio =
    monthlyBudget && monthlyBudget > 0 ? monthlyTotal / monthlyBudget : 0;

  return (
    <BottomSheetModal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabelledBy="notifications-modal-title"
      maxWidthClass="max-w-md"
    >
      <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-2 sm:px-6 sm:pt-5">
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

      <div
        data-sheet-scroll="true"
        className="flex flex-col gap-3 overflow-y-auto px-5 pb-6 sm:px-6"
      >
        {/* Rappel push automatique de midi (12h00) */}
        <div className="rounded-2xl border border-blue-500/25 bg-blue-500/10 p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <BellRing
                className="mt-0.5 h-5 w-5 shrink-0 text-blue-400"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-white">
                  Notification automatique à midi
                </p>
                <p className="mt-0.5 text-xs text-slate-300">
                  Rappel quotidien à 12h00 avec votre total du mois.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={noonEnabled}
              disabled={!noonSupported}
              onClick={onToggleNoonReminder}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition duration-200 ${
                !noonSupported
                  ? 'cursor-not-allowed bg-slate-700 opacity-50'
                  : noonEnabled
                  ? 'bg-emerald-500'
                  : 'bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                  noonEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {!noonSupported && (
            <p className="mt-2 text-xs text-amber-300">
              Les notifications ne sont pas supportées par ce navigateur.
            </p>
          )}
          {noonSupported && noonPermission === 'denied' && (
            <p className="mt-2 text-xs text-amber-300">
              Autorisation bloquée dans les réglages du navigateur ou du téléphone.
            </p>
          )}
          {noonSupported && noonEnabled && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={onTestNoonNotification}
                className="cursor-pointer rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                Tester maintenant
              </button>
            </div>
          )}
        </div>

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
    </BottomSheetModal>
  );
}
