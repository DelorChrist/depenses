import { useEffect, useRef, useState, type FormEvent } from 'react';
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
import { BottomSheetModal } from './BottomSheetModal';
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

type VoiceStep = 'amount' | 'label';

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
  const [voiceStep, setVoiceStep] = useState<VoiceStep>('amount');
  const [usedVoice, setUsedVoice] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isListingScrolled, setIsListingScrolled] = useState(false);

  const activeCaptureStepRef = useRef<VoiceStep>('amount');
  const listScrollRef = useRef<HTMLDivElement | null>(null);
  const amountInputRef = useRef<HTMLInputElement | null>(null);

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
      setVoiceStep('amount');
      setIsListingScrolled(false);
      activeCaptureStepRef.current = 'amount';
    }
  }, [title, stopListening, resetTranscript]);

  // Applique la transcription selon l'étape en cours : 1er clic = Montant, 2e clic = Libellé
  useEffect(() => {
    if (!transcript || !title) return;
    const step = activeCaptureStepRef.current;

    if (step === 'amount') {
      const parsed = parseVoiceExpense(transcript, [title]);
      if (parsed.amount !== null) {
        setAmountInput(String(parsed.amount));
      } else {
        const digitsOnly = transcript.replace(/[^\d.,]/g, '').replace(',', '.');
        if (digitsOnly) {
          setAmountInput(digitsOnly);
        }
      }
    } else {
      const cleaned = transcript.trim();
      if (cleaned) {
        setLabelInput(cleaned.charAt(0).toUpperCase() + cleaned.slice(1));
      }
    }

    setUsedVoice(true);
    setFormError(null);
  }, [transcript, title]);

  // Passe à l'étape suivante dès que l'écoute s'arrête après avoir capturé du texte
  useEffect(() => {
    if (!isListening && transcript) {
      if (activeCaptureStepRef.current === 'amount') {
        setVoiceStep('label');
      } else {
        setVoiceStep('amount');
      }
    }
  }, [isListening, transcript]);

  const handleDicterClick = () => {
    if (isListingScrolled) {
      setIsListingScrolled(false);
      listScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (isListening) {
      stopListening();
      return;
    }
    activeCaptureStepRef.current = voiceStep;
    startListening();
  };

  const colorStyle = title
    ? COLOR_OPTIONS[title.color] ?? COLOR_OPTIONS.blue
    : COLOR_OPTIONS.blue;
  const categoryTotal = expenses.reduce((sum, e) => sum + e.amount, 0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title) return;

    if (isListingScrolled) {
      setIsListingScrolled(false);
      listScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      window.setTimeout(() => amountInputRef.current?.focus(), 200);
      return;
    }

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
    setVoiceStep('amount');
    activeCaptureStepRef.current = 'amount';
    resetTranscript();
  };

  const handleListingScroll = () => {
    const el = listScrollRef.current;
    if (!el) return;
    if (el.scrollTop > 20 && !isListingScrolled) {
      setIsListingScrolled(true);
    } else if (el.scrollTop <= 4 && isListingScrolled) {
      setIsListingScrolled(false);
    }
  };

  return (
    <BottomSheetModal
      isOpen={title !== null}
      onClose={onClose}
      ariaLabelledBy="category-detail-title"
    >
      {title && (
        <>
          {/* En-tête fixe */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 pb-2.5 pt-1 sm:p-5">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${colorStyle.badgeBg} ${colorStyle.badgeText}`}
              >
                <TitleIcon name={title.icon} className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2
                  id="category-detail-title"
                  className="truncate text-base font-bold text-white sm:text-lg"
                >
                  {title.name}
                </h2>
                <p className="text-xs text-slate-400">
                  {formatMonthLabel(activeMonth)} : {formatCurrency(categoryTotal)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={onEditTitle}
                aria-label="Modifier cette catégorie"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onDeleteTitle}
                aria-label="Supprimer cette catégorie"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-500/15 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Zone d'ajout compacte : se replie au scroll pour laisser la liste monter, tout en gardant Ajouter visible */}
          <div className="shrink-0 border-b border-white/10 px-4 py-3 sm:px-5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Ajouter une dépense
              </span>
              <button
                type="button"
                onClick={handleDicterClick}
                disabled={!isSupported}
                className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition ${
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
                <span>
                  {isListening
                    ? 'Écoute... Arrêter'
                    : voiceStep === 'amount'
                    ? 'Dicter le montant'
                    : 'Dicter le libellé'}
                </span>
              </button>
            </div>

            {(transcript || voiceError) && !isListingScrolled && (
              <div className="mb-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-1.5 text-xs">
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
              className="flex flex-col rounded-2xl border border-white/10 bg-slate-900/60 p-3"
            >
              <div
                className={`grid transition-[grid-template-rows,opacity,margin] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isListingScrolled
                    ? 'mb-0 grid-rows-[0fr] opacity-0'
                    : 'mb-2.5 grid-rows-[1fr] opacity-100'
                }`}
              >
                <div className="min-h-0 overflow-hidden">
                  <div className="flex flex-col gap-2.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="min-w-0">
                        <label
                          htmlFor="detail-amount"
                          className="mb-1 block text-[11px] font-medium text-slate-300"
                        >
                          Montant (FCFA)
                        </label>
                        <input
                          ref={amountInputRef}
                          id="detail-amount"
                          type="text"
                          inputMode="decimal"
                          placeholder="5000"
                          value={amountInput}
                          onChange={(e) => {
                            setAmountInput(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          className="min-h-[42px] w-full min-w-0 rounded-xl border border-white/15 bg-slate-950/80 px-3 text-base text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
                        />
                      </div>

                      <div className="min-w-0 overflow-hidden">
                        <label
                          htmlFor="detail-date"
                          className="mb-1 block text-[11px] font-medium text-slate-300"
                        >
                          Date
                        </label>
                        <input
                          id="detail-date"
                          type="date"
                          value={dateInput}
                          onChange={(e) => setDateInput(e.target.value)}
                          className="box-border min-h-[42px] w-full min-w-0 max-w-full appearance-none rounded-xl border border-white/15 bg-slate-950/80 px-2.5 text-base text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
                        />
                      </div>
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor="detail-label"
                        className="mb-1 block text-[11px] font-medium text-slate-300"
                      >
                        Libellé
                      </label>
                      <input
                        id="detail-label"
                        type="text"
                        placeholder="Ex. Heure de conduite"
                        value={labelInput}
                        onChange={(e) => setLabelInput(e.target.value)}
                        className="min-h-[42px] w-full min-w-0 rounded-xl border border-white/15 bg-slate-950/80 px-3 text-base text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
                      />
                    </div>

                    {formError && (
                      <p role="alert" className="text-xs font-medium text-red-400">
                        {formError}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white shadow-lg shadow-blue-950/40 transition hover:bg-blue-500 active:scale-[0.99]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Ajouter</span>
              </button>
            </form>
          </div>

          {/* Listing scrollable : affiche 5 dépenses sans scroll, puis monte au scroll */}
          <div
            ref={listScrollRef}
            onScroll={handleListingScroll}
            data-sheet-scroll="true"
            className="min-h-0 flex-1 overflow-y-auto px-4 py-3 sm:px-5"
          >
            {expenses.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-6 text-center">
                <Receipt className="h-7 w-7 text-slate-500" aria-hidden="true" />
                <p className="mt-2 text-sm font-medium text-slate-300">
                  Aucune dépense ce mois
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-1.5 pb-4">
                {expenses.map((expense) => (
                  <li
                    key={expense.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/50 px-3 py-2"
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
                      <p className="text-[11px] text-slate-400">
                        {formatShortDate(expense.date)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-white">
                        {formatCurrency(expense.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(expense.id)}
                        aria-label={`Supprimer ${expense.label}`}
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-500/15 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </BottomSheetModal>
  );
}
