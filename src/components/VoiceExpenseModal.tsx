import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Mic, MicOff, X } from 'lucide-react';
import { useVoiceInput } from '../hooks/useVoiceInput';
import type { ExpenseTitle } from '../types/expense';
import { getTodayIsoDate } from '../utils/calculations';
import { parseVoiceExpense } from '../utils/voiceParser';

interface VoiceExpenseModalProps {
  isOpen: boolean;
  titles: ExpenseTitle[];
  defaultTitleId: string | null;
  onClose: () => void;
  onSave: (params: {
    titleId: string;
    amount: number;
    label: string;
    date: string;
    isVoiceNote: boolean;
  }) => void;
}

export function VoiceExpenseModal({
  isOpen,
  titles,
  defaultTitleId,
  onClose,
  onSave,
}: VoiceExpenseModalProps) {
  const {
    isSupported,
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  } = useVoiceInput();

  const [selectedTitleId, setSelectedTitleId] = useState<string>(
    defaultTitleId ?? titles[0]?.id ?? ''
  );
  const [amountInput, setAmountInput] = useState('');
  const [labelInput, setLabelInput] = useState('');
  const [dateInput, setDateInput] = useState(() => getTodayIsoDate());
  const [validationError, setValidationError] = useState<string | null>(null);

  const amountRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedTitleId(defaultTitleId ?? titles[0]?.id ?? '');
      setAmountInput('');
      setLabelInput('');
      setDateInput(getTodayIsoDate());
      setValidationError(null);
      resetTranscript();
    } else {
      stopListening();
    }
  }, [isOpen, defaultTitleId, titles, resetTranscript, stopListening]);

  useEffect(() => {
    if (!transcript) return;
    const parsed = parseVoiceExpense(transcript, titles);
    if (parsed.matchedTitleId) {
      setSelectedTitleId(parsed.matchedTitleId);
    }
    if (parsed.amount !== null) {
      setAmountInput(String(parsed.amount));
    } else {
      amountRef.current?.focus();
    }
    if (parsed.label) {
      setLabelInput(parsed.label);
    }
  }, [transcript, titles]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTitleId) {
      setValidationError('Veuillez choisir un titre de dépense.');
      return;
    }
    const numeric = parseFloat(amountInput.replace(',', '.'));
    if (Number.isNaN(numeric) || numeric <= 0) {
      setValidationError('Montant manquant ou invalide. Indiquez un montant supérieur à 0.');
      amountRef.current?.focus();
      return;
    }
    onSave({
      titleId: selectedTitleId,
      amount: numeric,
      label: labelInput.trim() || 'Note vocale',
      date: dateInput || getTodayIsoDate(),
      isVoiceNote: Boolean(transcript),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-modal-title"
    >
      <div className="glass-panel max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-5 sm:rounded-2xl sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 id="voice-modal-title" className="text-lg font-bold text-white">
              Note vocale rapide
            </h2>
            <p className="text-xs text-slate-400">
              Dites par exemple : "5000 francs heure de conduite"
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre vocale"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Zone micro */}
        <div className="mt-5 flex flex-col items-center rounded-2xl border border-white/10 bg-slate-900/60 p-4 text-center">
          {isSupported ? (
            <>
              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                aria-label={isListening ? 'Arrêter la dictée' : 'Démarrer la dictée'}
                className={`flex h-16 w-16 cursor-pointer items-center justify-center rounded-full text-white shadow-lg transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${
                  isListening
                    ? 'animate-pulse bg-red-600 hover:bg-red-500'
                    : 'bg-emerald-600 hover:bg-emerald-500'
                }`}
              >
                {isListening ? (
                  <MicOff className="h-7 w-7" aria-hidden="true" />
                ) : (
                  <Mic className="h-7 w-7" aria-hidden="true" />
                )}
              </button>
              <p className="mt-3 text-sm font-medium text-slate-200">
                {isListening
                  ? 'Écoute en cours... Appuyez pour arrêter'
                  : 'Appuyez sur le micro pour dicter'}
              </p>
              {transcript && (
                <p className="mt-2 rounded-lg bg-slate-950/70 px-3 py-1.5 text-xs text-emerald-300">
                  "{transcript}"
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-amber-300">
              La dictée vocale n est pas disponible sur ce navigateur. Saisissez la dépense ci-dessous.
            </p>
          )}

          {error && (
            <p role="alert" className="mt-2 text-xs font-medium text-amber-300">
              {error}
            </p>
          )}
        </div>

        {/* Formulaire de vérification */}
        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3.5">
          <div>
            <label
              htmlFor="voice-title-select"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Titre de dépense
            </label>
            <select
              id="voice-title-select"
              value={selectedTitleId}
              onChange={(e) => setSelectedTitleId(e.target.value)}
              className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/15 bg-slate-950/80 px-3 text-base text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
            >
              {titles.length === 0 ? (
                <option value="">Aucun titre créé</option>
              ) : (
                titles.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="voice-amount"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Montant (FCFA)
              </label>
              <input
                ref={amountRef}
                id="voice-amount"
                type="text"
                inputMode="decimal"
                placeholder="5000"
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/15 bg-slate-950/80 px-3 text-base text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="voice-date"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Date
              </label>
              <input
                id="voice-date"
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/15 bg-slate-950/80 px-3 text-base text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="voice-label"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Libellé
            </label>
            <input
              id="voice-label"
              type="text"
              placeholder="Ex. Heure de conduite"
              value={labelInput}
              onChange={(e) => setLabelInput(e.target.value)}
              className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/15 bg-slate-950/80 px-3 text-base text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
            />
          </div>

          {validationError && (
            <p role="alert" className="text-xs font-medium text-red-400">
              {validationError}
            </p>
          )}

          <div className="mt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] cursor-pointer rounded-xl border border-white/15 px-4 text-sm font-medium text-slate-300 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Enregistrer</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
