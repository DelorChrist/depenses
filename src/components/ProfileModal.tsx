import { useEffect, useState, type FormEvent } from 'react';
import { Check, LogOut, User, X } from 'lucide-react';

export interface UserProfile {
  name: string;
  monthlyBudget: number | null;
}

interface ProfileModalProps {
  isOpen: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSave: (profile: UserProfile) => void;
  onLogout: () => void;
}

export function ProfileModal({
  isOpen,
  profile,
  onClose,
  onSave,
  onLogout,
}: ProfileModalProps) {
  const [name, setName] = useState(profile.name);
  const [budgetInput, setBudgetInput] = useState(
    profile.monthlyBudget ? String(profile.monthlyBudget) : ''
  );

  useEffect(() => {
    if (isOpen) {
      setName(profile.name);
      setBudgetInput(profile.monthlyBudget ? String(profile.monthlyBudget) : '');
    }
  }, [isOpen, profile]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedBudget = parseFloat(budgetInput.replace(/\s+/g, '').replace(',', '.'));
    onSave({
      name: name.trim(),
      monthlyBudget:
        !Number.isNaN(parsedBudget) && parsedBudget > 0 ? parsedBudget : null,
    });
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl p-5 sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600/20 text-blue-400">
              <User className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 id="profile-modal-title" className="text-lg font-bold text-white">
              Mon profil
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

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Nom ou pseudo
            </label>
            <input
              id="profile-name"
              type="text"
              placeholder="Ex. Bagui"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/15 bg-slate-950/80 px-3 text-base text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="profile-budget"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Plafond mensuel souhaité en FCFA (optionnel)
            </label>
            <input
              id="profile-budget"
              type="text"
              inputMode="decimal"
              placeholder="Ex. 150000"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/15 bg-slate-950/80 px-3 text-base text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
            />
            <p className="mt-1 text-xs text-slate-400">
              Vous recevrez une alerte dans la cloche si vos dépenses dépassent 80% de ce plafond.
            </p>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Se déconnecter</span>
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] cursor-pointer rounded-xl border border-white/15 px-4 text-sm font-medium text-slate-300 transition hover:bg-white/10"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Enregistrer</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
