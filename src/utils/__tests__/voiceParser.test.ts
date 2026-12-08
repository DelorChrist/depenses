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
  it('extrait un montant entier suivi de euros et le libellé', () => {
    const result = parseVoiceExpense('45 euros heure de conduite', sampleTitles);
    expect(result.amount).toBe(45);
    expect(result.label).toBe('Heure de conduite');
  });

  it('extrait un montant parlé avec centimes ("12 euros 50")', () => {
    const result = parseVoiceExpense('12 euros 50 sandwich midi', sampleTitles);
    expect(result.amount).toBe(12.5);
    expect(result.label).toBe('Sandwich midi');
  });

  it('extrait un montant avec virgule ou symbole euro ("25,90 €")', () => {
    const result = parseVoiceExpense('25,90 € code de la route', sampleTitles);
    expect(result.amount).toBe(25.9);
    expect(result.label).toBe('Code de la route');
  });

  it('détecte automatiquement un titre correspondant dans la phrase', () => {
    const result = parseVoiceExpense('Permis de conduire 60 euros leçon', sampleTitles);
    expect(result.amount).toBe(60);
    expect(result.matchedTitleId).toBe('t1');
    expect(result.label).toBe('Leçon');
  });

  it('gère une phrase sans montant (cas limite 2) en retournant amount null', () => {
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
