import { useState, type FormEvent } from 'react';
import { Mic, Plus, Receipt, Trash2 } from 'lucide-react';
import type { ExpenseItem, ExpenseTitle } from '../types/expense';
import { formatCurrency, formatShortDate, getTodayIsoDate } from '../utils/calculations';
import { COLOR_OPTIONS } from '../utils/icons';
import { TitleIcon } from './TitleIcon';

interface ExpenseListProps {
  selectedTitle: ExpenseTitle | null;
  expenses: ExpenseItem[];
  activeMonth: string;
  onAddExpense: (params: {
    titleId: string;
    amount: number;
    label: string;
    date: string;
  }) => void;
  onDeleteExpense: (id: string) => void;
  onOpenVoiceForTitle: () => void;
}

export function ExpenseList({
  selectedTitle,
  expenses,
  activeMonth,
  onAddExpense,
  onDeleteExpense,
  onOpenVoiceForTitle,
}: ExpenseListProps) {
  const [amountInput, setAmountInput] = useState('');
  const [labelInput, setLabelInput] = useState('');
  const [dateInput, setDateInput] = useState(() => getTodayIsoDate());
  const [formError, setFormError] = useState<string | null>(null);

  if (!selectedTitle) {
    return (
      <section className="glass-card flex flex-col items-center justify-center rounded-2xl p-8 text-center">
        <Receipt className="h-10 w-10 text-slate-500" aria-hidden="true" />
        <h3 className="mt-3 text-lg font-semibold text-white">
          Sélectionnez un titre de dépense
        </h3>
        <p className="mt-1 max-w-sm text-sm text-slate-400">
          Choisissez une carte à gauche ou créez un nouveau titre pour noter vos dépenses du mois.
        </p>
      </section>
    );
  }

  const colorStyle = COLOR_OPTIONS[selectedTitle.color] ?? COLOR_OPTIONS.blue;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(amountInput.replace(',', '.'));
    if (Number.isNaN(numeric) || numeric <= 0) {
      setFormError('Veuillez saisir un montant valide supérieur à 0.');
      return;
    }
    setFormError(null);
    onAddExpense({
      titleId: selectedTitle.id,
      amount: numeric,
      label: labelInput.trim() || selectedTitle.name,
      date: dateInput || getTodayIsoDate(),
    });
    setAmountInput('');
    setLabelInput('');
  };

  return (
    <section className="glass-card flex min-w-0 flex-col gap-4 overflow-hidden rounded-2xl p-3.5 sm:gap-5 sm:p-6">
      {/* En-tête du titre sélectionné */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${colorStyle.badgeBg} ${colorStyle.badgeText}`}
          >
            <TitleIcon name={selectedTitle.icon} className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white sm:text-xl">
              {selectedTitle.name}
            </h2>
            <p className="text-xs text-slate-400">
              Dépenses enregistrées pour {activeMonth}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenVoiceForTitle}
          className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-2 text-sm font-medium text-emerald-300 transition duration-200 hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <Mic className="h-4 w-4" aria-hidden="true" />
          <span>Dicter une dépense</span>
        </button>
      </div>

      {/* Formulaire d'ajout rapide */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-white/10 bg-slate-900/50 p-3.5 sm:p-4"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-3">
            <label
              htmlFor="quick-amount"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Montant (FCFA)
            </label>
            <input
              id="quick-amount"
              type="text"
              inputMode="decimal"
              placeholder="5000"
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value);
                if (formError) setFormError(null);
              }}
              className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/15 bg-slate-950/70 px-3 text-base text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
            />
          </div>

          <div className="sm:col-span-5">
            <label
              htmlFor="quick-label"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Libellé
            </label>
            <input
              id="quick-label"
              type="text"
              placeholder="Ex. Heure de conduite"
              value={labelInput}
              onChange={(e) => setLabelInput(e.target.value)}
              className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/15 bg-slate-950/70 px-3 text-base text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
            />
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="quick-date"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Date
            </label>
            <div className="flex min-w-0 gap-2">
              <input
                id="quick-date"
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-white/15 bg-slate-950/70 px-3 text-base text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
              />
              <button
                type="submit"
                aria-label="Ajouter la dépense"
                className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl bg-blue-600 px-3 text-white transition duration-150 hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
              >
                <Plus className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {formError && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-400">
            {formError}
          </p>
        )}
      </form>

      {/* Liste des dépenses */}
      {expenses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 py-10 text-center">
          <Receipt className="h-8 w-8 text-slate-500" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-slate-300">
            Aucune dépense pour ce mois
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Ajoutez votre première dépense ci-dessus ou utilisez la note vocale.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {expenses.map((expense) => (
            <li
              key={expense.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/40 px-3.5 py-3 transition duration-150 hover:border-white/20"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-medium text-white">
                    {expense.label}
                  </p>
                  {expense.isVoiceNote && (
                    <span
                      title="Ajouté par note vocale"
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-medium text-emerald-300"
                    >
                      <Mic className="h-3 w-3" aria-hidden="true" />
                      Vocal
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  {formatShortDate(expense.date)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white sm:text-base">
                  {formatCurrency(expense.amount)}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteExpense(expense.id)}
                  title={`Supprimer ${expense.label}`}
                  aria-label={`Supprimer ${expense.label}`}
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition duration-150 hover:bg-red-500/15 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
