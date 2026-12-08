import { describe, it, expect } from 'vitest';
import {
  filterExpensesByMonth,
  getMonthlyTotal,
  getTitleMonthlyTotal,
  formatCurrency,
  shiftMonthKey,
  getCurrentMonthKey,
} from '../calculations';
import type { ExpenseItem } from '../../types/expense';

const items: ExpenseItem[] = [
  {
    id: '1',
    titleId: 't1',
    amount: 45,
    label: 'Heure de conduite',
    date: '2026-12-03',
    createdAt: '2026-12-03T10:00:00Z',
  },
  {
    id: '2',
    titleId: 't1',
    amount: 30.5,
    label: 'Code en ligne',
    date: '2026-12-05',
    createdAt: '2026-12-05T14:00:00Z',
  },
  {
    id: '3',
    titleId: 't2',
    amount: 62.4,
    label: 'Supermarché',
    date: '2026-12-07',
    createdAt: '2026-12-07T18:00:00Z',
  },
  {
    id: '4',
    titleId: 't1',
    amount: 100,
    label: 'Inscription mois dernier',
    date: '2026-11-20',
    createdAt: '2026-11-20T09:00:00Z',
  },
];

describe('calculations', () => {
  it('filtre les dépenses par mois YYYY-MM', () => {
    const dec = filterExpensesByMonth(items, '2026-12');
    expect(dec).toHaveLength(3);
    const nov = filterExpensesByMonth(items, '2026-11');
    expect(nov).toHaveLength(1);
  });

  it('calcule le total mensuel global avec précision décimale', () => {
    expect(getMonthlyTotal(items, '2026-12')).toBe(137.9);
    expect(getMonthlyTotal(items, '2026-10')).toBe(0);
  });

  it('calcule le total mensuel pour un titre donné', () => {
    expect(getTitleMonthlyTotal(items, 't1', '2026-12')).toBe(75.5);
    expect(getTitleMonthlyTotal(items, 't2', '2026-12')).toBe(62.4);
  });

  it('navigue correctement entre les mois (changement année inclus)', () => {
    expect(shiftMonthKey('2026-01', -1)).toBe('2025-12');
    expect(shiftMonthKey('2026-12', 1)).toBe('2027-01');
  });

  it('formate un montant en FCFA sans long tiret', () => {
    const formatted = formatCurrency(15000);
    expect(formatted).toContain('15');
    expect(formatted).toContain('000');
    expect(formatted).toContain('FCFA');
    expect(formatted).not.toContain('—');
  });

  it('retourne un mois courant au format YYYY-MM', () => {
    expect(getCurrentMonthKey()).toMatch(/^\d{4}-\d{2}$/);
  });
});
