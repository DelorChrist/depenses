import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { ExpenseTitle } from '../types/expense';
import { formatCurrency } from '../utils/calculations';
import { COLOR_OPTIONS } from '../utils/icons';
import { TitleIcon } from './TitleIcon';

interface TitleCardProps {
  title: ExpenseTitle;
  titleTotal: number;
  monthlyTotal: number;
  expenseCount: number;
  isSelected: boolean;
  onSelect: () => void;
  onQuickAdd: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function TitleCard({
  title,
  titleTotal,
  monthlyTotal,
  expenseCount,
  isSelected,
  onSelect,
  onQuickAdd,
  onEdit,
  onDelete,
}: TitleCardProps) {
  const colorStyle = COLOR_OPTIONS[title.color] ?? COLOR_OPTIONS.blue;
  const percentage =
    monthlyTotal > 0 ? Math.min(100, Math.round((titleTotal / monthlyTotal) * 100)) : 0;

  return (
    <article
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      tabIndex={0}
      role="button"
      aria-pressed={isSelected}
      className={`glass-card group relative min-w-0 cursor-pointer overflow-hidden rounded-2xl p-3.5 sm:p-4 transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
        isSelected
          ? `ring-2 ${colorStyle.ring} bg-slate-800/90`
          : 'hover:border-white/20 hover:bg-slate-800/60'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${colorStyle.badgeBg} ${colorStyle.badgeText}`}
          >
            <TitleIcon name={title.icon} className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-white">
              {title.name}
            </h2>
            <p className="text-xs text-slate-400">
              {expenseCount} {expenseCount > 1 ? 'dépenses' : 'dépense'} ce mois
            </p>
          </div>
        </div>

        <div
          className="flex items-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onQuickAdd}
            title={`Ajouter une dépense dans ${title.name}`}
            aria-label={`Ajouter une dépense dans ${title.name}`}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-slate-300 transition duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onEdit}
            title={`Modifier ${title.name}`}
            aria-label={`Modifier ${title.name}`}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            title={`Supprimer ${title.name}`}
            aria-label={`Supprimer ${title.name}`}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition duration-150 hover:bg-red-500/15 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-2">
        <span className="text-xl font-bold text-white">
          {formatCurrency(titleTotal)}
        </span>
        <span className="text-xs font-medium text-slate-400">
          {percentage}% du mois
        </span>
      </div>

      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/80">
        <div
          className={`h-full rounded-full transition-all duration-300 ${colorStyle.barBg}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </article>
  );
}
