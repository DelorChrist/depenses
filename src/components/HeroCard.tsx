import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  Mic,
  Plus,
} from 'lucide-react';
import type { ExpenseTitle } from '../types/expense';
import {
  formatCurrency,
  formatMonthLabel,
  getCurrentMonthKey,
  getTitleMonthlyTotal,
} from '../utils/calculations';
import type { ExpenseItem } from '../types/expense';
import { TitleIcon } from './TitleIcon';

interface HeroCardProps {
  activeMonth: string;
  titles: ExpenseTitle[];
  expenses: ExpenseItem[];
  monthlyTotal: number;
  selectedHeroTitleId: string | null; // null = "Total"
  onSelectHeroTitle: (titleId: string | null) => void;
  onPrevMonth: () => void;
  onCurrentMonth: () => void;
  onNewTitle: () => void;
  onOpenVoice: () => void;
  profileName: string;
  hasNotificationAlert: boolean;
  onOpenProfile: () => void;
  onOpenNotifications: () => void;
  isCollapsed: boolean;
}

export function HeroCard({
  activeMonth,
  titles,
  expenses,
  monthlyTotal,
  selectedHeroTitleId,
  onSelectHeroTitle,
  onPrevMonth,
  onCurrentMonth,
  onNewTitle,
  onOpenVoice,
  profileName,
  hasNotificationAlert,
  onOpenProfile,
  onOpenNotifications,
  isCollapsed,
}: HeroCardProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const currentMonthKey = getCurrentMonthKey();
  const isCurrentMonth = activeMonth === currentMonthKey;

  const selectedTitle = selectedHeroTitleId
    ? titles.find((t) => t.id === selectedHeroTitleId) ?? null
    : null;

  const displayedAmount = selectedTitle
    ? getTitleMonthlyTotal(expenses, selectedTitle.id, activeMonth)
    : monthlyTotal;

  const displayedLabel = selectedTitle ? selectedTitle.name : 'Total';

  const activeMonthCount = selectedTitle
    ? expenses.filter(
        (e) => e.titleId === selectedTitle.id && e.date.startsWith(activeMonth)
      ).length
    : expenses.filter((e) => e.date.startsWith(activeMonth)).length;

  return (
    <section
      aria-hidden={isCollapsed}
      className={`transition-all duration-300 ease-out ${
        isCollapsed
          ? 'pointer-events-none max-h-0 -translate-y-8 overflow-hidden opacity-0'
          : 'max-h-[600px] translate-y-0 opacity-100'
      }`}
    >
      <div className="glass-card relative overflow-visible rounded-3xl px-4 pb-6 pt-4 sm:px-6 sm:pb-7 sm:pt-5">
        {/* Barre supérieure : Profil à gauche, Mois au centre, Cloche notifications à droite */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Ouvrir mon profil"
            title={profileName ? `Profil : ${profileName}` : 'Mon profil'}
            className="flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/70 p-1 pr-2.5 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <img
              src="./icons/icon-192.png"
              alt="Profil"
              width={32}
              height={32}
              className="h-8 w-8 rounded-full object-cover"
            />
            <span className="max-w-[72px] truncate text-xs font-semibold text-slate-200">
              {profileName || 'Profil'}
            </span>
          </button>

          <span className="truncate rounded-full border border-white/10 bg-slate-900/70 px-2.5 py-1 text-xs font-medium text-slate-300">
            {formatMonthLabel(activeMonth)}
          </span>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Notifications"
            title="Notifications"
            className="relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-slate-900/70 text-slate-200 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            {hasNotificationAlert && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-slate-900" />
            )}
          </button>
        </div>

        {/* Sélecteur "Total v" + Montant principal centré */}
        <div className="relative mt-5 flex flex-col items-center text-center">
          <div className="relative">
            <button
              type="button"
              onClick={() => setDropdownOpen((v) => !v)}
              aria-expanded={dropdownOpen}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <span>{displayedLabel}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {dropdownOpen && (
              <div
                role="listbox"
                className="glass-panel absolute left-1/2 top-full z-30 mt-2 w-60 -translate-x-1/2 rounded-2xl p-1.5 shadow-2xl"
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={selectedHeroTitleId === null}
                  onClick={() => {
                    onSelectHeroTitle(null);
                    setDropdownOpen(false);
                  }}
                  className={`flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-xl px-3 text-left text-sm transition ${
                    selectedHeroTitleId === null
                      ? 'bg-blue-600/25 font-semibold text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span>Total du mois</span>
                  {selectedHeroTitleId === null && (
                    <Check className="h-4 w-4 text-blue-400" aria-hidden="true" />
                  )}
                </button>

                {titles.length > 0 && (
                  <div className="my-1 border-t border-white/10" />
                )}

                <div className="max-h-52 overflow-y-auto">
                  {titles.map((title) => {
                    const isActive = selectedHeroTitleId === title.id;
                    return (
                      <button
                        key={title.id}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onClick={() => {
                          onSelectHeroTitle(title.id);
                          setDropdownOpen(false);
                        }}
                        className={`flex min-h-[42px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 text-left text-sm transition ${
                          isActive
                            ? 'bg-blue-600/25 font-semibold text-white'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <TitleIcon
                            name={title.icon}
                            className="h-4 w-4 shrink-0 text-blue-400"
                          />
                          <span className="truncate">{title.name}</span>
                        </span>
                        {isActive && (
                          <Check
                            className="h-4 w-4 shrink-0 text-blue-400"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <p className="mt-1 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {formatCurrency(displayedAmount)}
          </p>

          <p className="mt-1.5 text-xs font-medium text-slate-400">
            {activeMonthCount}{' '}
            {activeMonthCount > 1 ? 'dépenses enregistrées' : 'dépense enregistrée'}
          </p>
        </div>

        {/* Ligne des 3 boutons : Mois passé | + | Ce mois */}
        <div className="mt-6 flex items-center justify-center gap-2.5 sm:gap-4">
          <button
            type="button"
            onClick={onPrevMonth}
            className={`flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition sm:px-5 sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
              !isCurrentMonth
                ? 'border-blue-400/50 bg-blue-600/25 text-white'
                : 'border-white/15 bg-slate-900/70 text-slate-200 hover:bg-white/10'
            }`}
          >
            <ArrowDownLeft className="h-4 w-4 text-blue-400" aria-hidden="true" />
            <span>Mois passé</span>
          </button>

          <button
            type="button"
            onClick={onNewTitle}
            aria-label="Ajouter un nouveau titre de dépense"
            title="Nouveau titre de dépense"
            className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-blue-600 text-white shadow-lg shadow-blue-950/60 transition hover:bg-blue-500 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            <Plus className="h-6 w-6" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onCurrentMonth}
            className={`flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition sm:px-5 sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
              isCurrentMonth
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-white/15 bg-slate-900/70 text-slate-200 hover:bg-white/10'
            }`}
          >
            <ArrowUpRight
              className="h-4 w-4 text-emerald-400"
              aria-hidden="true"
            />
            <span>Ce mois</span>
          </button>
        </div>

        {/* Pastille Note vocale rapide (style Synchronized de la maquette) */}
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={onOpenVoice}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-slate-900/80 px-4 py-1.5 text-xs font-medium text-slate-200 transition hover:border-emerald-500/40 hover:bg-emerald-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <Mic className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>Note vocale rapide</span>
          </button>
        </div>
      </div>
    </section>
  );
}
