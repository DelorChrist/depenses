import { useEffect, useState, type FormEvent } from 'react';
import { Mic, MicOff, Pencil, Plus, Receipt, Trash2, X } from 'lucide-react';
import { useVoiceInput } from '../hooks/useVoiceInput';
import type { ExpenseItem, ExpenseTitle } from '../types/expense';
import {
  formatCurrency,
  formatMonthLabel,
  formatShortDate,
  getTodayIsoDate,
} from '../utils/calculations';
import { COLOR_OPTIONS } from '../utils/icons';
import { parseVoiceExpense } from '../utils/voiceParser';
import { TitleIcon } from './TitleIcon';

interface CategoryDetailModalProps {
  title: ExpenseTitle | null;
  expenses: ExpenseItem[];
  activeMonth: string;
  onClose: () => void;
  onAddExpense: (params: {
    titleId: string;
    amount: number;
    label: string;
    date: string;
    isVoiceNote?: boolean;
  }) => void;
  onDeleteExpense: (id: string) => void;
  onEditTitle: () => void;
  onDeleteTitle: () => void;
}

export function CategoryDetailModal({
  title,
  expenses,
  activeMonth,
  onClose,
  onAddExpense,
  onDeleteExpense,
  onEditTitle,
  onDeleteTitle,
}: CategoryDetailModalProps) {
  const [amountInput, setAmountInput] = useState('');
  const [labelInput, setLabelInput] = useState('');
  const [dateInput, setDateInput] = useState(() => getTodayIsoDate());
  const [usedVoice, setUsedVoice] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    isSupported,
    isListening,
    transcript,
    error: voiceError,
    startListening,
    stopListening,
    resetTranscript,
  } = useVoiceInput();

  useEffect(() => {
    if (!title) {
      stopListening();
      resetTranscript();
      setUsedVoice(false);
    }
  }, [title, stopListening, resetTranscript]);

  useEffect(() => {
    if (!transcript || !title) return;
    const parsed = parseVoiceExpense(transcript, [title]);
    if (parsed.amount !== null) {
      setAmountInput(String(parsed.amount));
    }
    if (parsed.label) {
      setLabelInput(parsed.label);
    }
    setUsedVoice(true);
    setFormError(null);
  }, [transcript, title]);

  if (!title) return null;

  const colorStyle = COLOR_OPTIONS[title.color] ?? COLOR_OPTIONS.blue;
  const categoryTotal = expenses.reduce((sum, e) => sum + e.amount, 0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(amountInput.replace(',', '.'));
    if (Number.isNaN(numeric) || numeric <= 0) {
      setFormError('Veuillez saisir un montant valide supérieur à 0.');
      return;
    }
    setFormError(null);
    onAddExpense({
      titleId: title.id,
      amount: numeric,
      label: labelInput.trim() || title.name,
      date: dateInput || getTodayIsoDate(),
      isVoiceNote: usedVoice,
    });
    setAmountInput('');
    setLabelInput('');
    setUsedVoice(false);
    resetTranscript();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-detail-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl"
      >
        {/* En-tête */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 p-4 sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${colorStyle.badgeBg} ${colorStyle.badgeText}`}
            >
              <TitleIcon name={title.icon} className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="category-detail-title"
                className="truncate text-lg font-bold text-white"
              >
                {title.name}
              </h2>
              <p className="text-xs text-slate-400">
                {formatMonthLabel(activeMonth)} : {formatCurrency(categoryTotal)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onEditTitle}
              aria-label="Modifier cette catégorie"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onDeleteTitle}
              aria-label="Supprimer cette catégorie"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-500/15 hover:text-red-400"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Corps scrollable */}
        <div className="flex flex-col gap-4 overflow-y-auto p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Ajouter une dépense
            </span>
            <button
              type="button"
              onClick={isListening ? stopListening : startListening}
              disabled={!isSupported}
              className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition ${
                !isSupported
                  ? 'cursor-not-allowed border-white/10 bg-white/5 text-slate-500'
                  : isListening
                  ? 'animate-pulse border-red-500/50 bg-red-600 text-white'
                  : 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
              }`}
            >
              {isListening ? (
                <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isListening ? 'Écoute... Arrêter' : 'Dicter'}</span>
            </button>
          </div>

          {(transcript || voiceError) && (
            <div className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs">
              {transcript && (
                <p className="text-emerald-300">Dictée : "{transcript}"</p>
              )}
              {voiceError && (
                <p role="alert" className="text-amber-300">
                  {voiceError}
                </p>
              )}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 p-3.5"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="detail-amount"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Montant (FCFA)
                </label>
                <input
                  id="detail-amount"
                  type="text"
                  inputMode="decimal"
                  placeholder="5000"
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/15 bg-slate-950/80 px-3 text-base text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
                />
              </div>

              <div className="min-w-0 overflow-hidden">
                <label
                  htmlFor="detail-date"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Date
                </label>
                <input
                  id="detail-date"
                  type="date"
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="box-border min-h-[44px] w-full min-w-0 max-w-full appearance-none rounded-xl border border-white/15 bg-slate-950/80 px-3 text-base text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
                />
              </div>
            </div>

            <div className="mt-3 flex min-w-0 gap-2">
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="detail-label"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Libellé
                </label>
                <input
                  id="detail-label"
                  type="text"
                  placeholder="Ex. Heure de conduite"
                  value={labelInput}
                  onChange={(e) => setLabelInput(e.target.value)}
                  className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/15 bg-slate-950/80 px-3 text-base text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  aria-label="Ajouter la dépense"
                  className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl bg-blue-600 px-3.5 text-white transition hover:bg-blue-500"
                >
                  <Plus className="h-5 w-5" aria-hidden="true" />
                </button>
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
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-8 text-center">
              <Receipt className="h-8 w-8 text-slate-500" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-slate-300">
                Aucune dépense ce mois
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {expenses.map((expense) => (
                <li
                  key={expense.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/50 px-3.5 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium text-white">
                        {expense.label}
                      </p>
                      {expense.isVoiceNote && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-medium text-emerald-300">
                          <Mic className="h-3 w-3" aria-hidden="true" />
                          Vocal
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      {formatShortDate(expense.date)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">
                      {formatCurrency(expense.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(expense.id)}
                      aria-label={`Supprimer ${expense.label}`}
                      className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-500/15 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
