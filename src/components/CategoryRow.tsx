import { ChevronRight } from 'lucide-react';
import type { ExpenseTitle } from '../types/expense';
import { formatCurrency } from '../utils/calculations';
import { COLOR_OPTIONS } from '../utils/icons';
import { TitleIcon } from './TitleIcon';

interface CategoryRowProps {
  title: ExpenseTitle;
  amount: number;
  expenseCount: number;
  onClick: () => void;
}

export function CategoryRow({
  title,
  amount,
  expenseCount,
  onClick,
}: CategoryRowProps) {
  const colorStyle = COLOR_OPTIONS[title.color] ?? COLOR_OPTIONS.blue;

  return (
    <button
      type="button"
      onClick={onClick}
      className="glass-card flex min-h-[68px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition duration-150 hover:border-white/20 hover:bg-slate-800/70 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${colorStyle.badgeBg} ${colorStyle.badgeText}`}
        >
          <TitleIcon name={title.icon} className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white sm:text-base">
            {title.name}
          </p>
          <p className="text-xs text-slate-400">
            {expenseCount} {expenseCount > 1 ? 'dépenses' : 'dépense'}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="text-sm font-bold text-white sm:text-base">
          {formatCurrency(amount)}
        </span>
        <ChevronRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
      </div>
    </button>
  );
}
