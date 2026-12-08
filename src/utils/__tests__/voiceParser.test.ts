import { describe, it, expect } from 'vitest';
import { parseVoiceExpense } from '../voiceParser';
import type { ExpenseTitle } from '../../types/expense';

const sampleTitles: ExpenseTitle[] = [
  {
    id: 't1',
    name: 'Permis de conduire',
    icon: 'car',
    color: 'blue',
    createdAt: '2026-12-01T10:00:00Z',
  },
  {
    id: 't2',
    name: 'Courses',
    icon: 'shopping-cart',
    color: 'emerald',
    createdAt: '2026-12-01T10:00:00Z',
  },
];

describe('parseVoiceExpense', () => {
  it('extrait un montant en francs et le libellé', () => {
    const result = parseVoiceExpense('5000 francs heure de conduite', sampleTitles);
    expect(result.amount).toBe(5000);
    expect(result.label).toBe('Heure de conduite');
  });

  it('extrait un montant avec séparateur de milliers ("15 000 FCFA")', () => {
    const result = parseVoiceExpense('15 000 FCFA code de la route', sampleTitles);
    expect(result.amount).toBe(15000);
    expect(result.label).toBe('Code de la route');
  });

  it('extrait un montant suivi de francs cfa ou cfa ("2500 cfa")', () => {
    const result = parseVoiceExpense('2500 cfa sandwich midi', sampleTitles);
    expect(result.amount).toBe(2500);
    expect(result.label).toBe('Sandwich midi');
  });

  it('détecte automatiquement un titre correspondant dans la phrase', () => {
    const result = parseVoiceExpense('Permis de conduire 10000 francs leçon', sampleTitles);
    expect(result.amount).toBe(10000);
    expect(result.matchedTitleId).toBe('t1');
    expect(result.label).toBe('Leçon');
  });

  it('gère une phrase sans montant (cas limite) en retournant amount null', () => {
    const result = parseVoiceExpense('essence voiture', sampleTitles);
    expect(result.amount).toBeNull();
    expect(result.label).toBe('Essence voiture');
    expect(result.matchedTitleId).toBeNull();
  });

  it('gère une chaîne vide proprement', () => {
    const result = parseVoiceExpense('   ', sampleTitles);
    expect(result.amount).toBeNull();
    expect(result.label).toBe('');
  });
});
