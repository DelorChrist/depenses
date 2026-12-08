import { useEffect, useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import type { AccentColor, ExpenseTitle, IconName } from '../types/expense';
import { COLOR_OPTIONS, ICON_OPTIONS } from '../utils/icons';
import { TitleIcon } from './TitleIcon';

interface TitleFormModalProps {
  isOpen: boolean;
  editingTitle: ExpenseTitle | null;
  onClose: () => void;
  onSave: (name: string, icon: IconName, color: AccentColor) => void;
}

export function TitleFormModal({
  isOpen,
  editingTitle,
  onClose,
  onSave,
}: TitleFormModalProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<IconName>('car');
  const [color, setColor] = useState<AccentColor>('blue');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(editingTitle?.name ?? '');
      setIcon(editingTitle?.icon ?? 'car');
      setColor(editingTitle?.color ?? 'blue');
      setError(null);
    }
  }, [isOpen, editingTitle]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Veuillez donner un nom à ce titre de dépense.');
      return;
    }
    onSave(name.trim(), icon, color);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="title-modal-heading"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl p-5 sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="title-modal-heading" className="text-lg font-bold text-white">
            {editingTitle ? 'Modifier le titre' : 'Nouveau titre de dépense'}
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

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          <div>
            <label
              htmlFor="title-name-input"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Nom du titre
            </label>
            <input
              id="title-name-input"
              type="text"
              placeholder="Ex. Permis de conduire"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/15 bg-slate-950/80 px-3 text-base text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 sm:text-sm"
            />
            {error && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                {error}
              </p>
            )}
          </div>

          <div>
            <span className="mb-2 block text-xs font-medium text-slate-300">
              Icône
            </span>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.name}
                  type="button"
                  onClick={() => setIcon(opt.name)}
                  title={opt.label}
                  aria-label={opt.label}
                  aria-pressed={icon === opt.name}
                  className={`flex h-11 cursor-pointer items-center justify-center rounded-xl border transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                    icon === opt.name
                      ? 'border-blue-400 bg-blue-600/30 text-white'
                      : 'border-white/10 bg-slate-900/60 text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <TitleIcon name={opt.name} className="h-5 w-5" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-xs font-medium text-slate-300">
              Couleur
            </span>
            <div className="flex flex-wrap gap-2">
              {Object.values(COLOR_OPTIONS).map((opt) => (
                <button
                  key={opt.name}
                  type="button"
                  onClick={() => setColor(opt.name)}
                  aria-label={opt.label}
                  aria-pressed={color === opt.name}
                  className={`flex h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-medium transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                    color === opt.name
                      ? 'border-white/50 bg-white/15 text-white'
                      : 'border-white/10 bg-slate-900/60 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span className={`h-3 w-3 rounded-full ${opt.barBg}`} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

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
              className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{editingTitle ? 'Mettre à jour' : 'Créer'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
