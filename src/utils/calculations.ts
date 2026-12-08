import type { ExpenseItem } from '../types/expense';

const MONTH_NAMES_FR = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];

export function getCurrentMonthKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const date = new Date(parseInt(yearStr, 10), parseInt(monthStr, 10) - 1 + delta, 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const monthIndex = parseInt(monthStr, 10) - 1;
  const monthName = MONTH_NAMES_FR[monthIndex] ?? monthStr;
  return `${monthName} ${yearStr}`;
}

export function filterExpensesByMonth(
  expenses: ExpenseItem[],
  monthKey: string
): ExpenseItem[] {
  return expenses.filter((item) => item.date.startsWith(monthKey));
}

export function getMonthlyTotal(
  expenses: ExpenseItem[],
  monthKey: string
): number {
  const total = filterExpensesByMonth(expenses, monthKey).reduce(
    (sum, item) => sum + item.amount,
    0
  );
  return Math.round(total * 100) / 100;
}

export function getTitleMonthlyTotal(
  expenses: ExpenseItem[],
  titleId: string,
  monthKey: string
): number {
  const total = filterExpensesByMonth(expenses, monthKey)
    .filter((item) => item.titleId === titleId)
    .reduce((sum, item) => sum + item.amount, 0);
  return Math.round(total * 100) / 100;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}
