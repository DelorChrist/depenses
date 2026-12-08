import type { ExpenseTitle, ParsedVoiceExpense } from '../types/expense';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function capitalizeFirst(value: string): string {
  const trimmed = value.trim().replace(/^[\s,.:;!?-]+|[\s,.:;!?-]+$/g, '');
  if (!trimmed) {
    return '';
  }
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

/**
 * Analyse une transcription vocale en français pour en extraire :
 * - le montant en Francs CFA (ex. "5000 francs", "5 000 fcfa", "15000 cfa", "2500 f")
 * - le titre correspondant s'il est mentionné dans la phrase
 * - le libellé nettoyé de la dépense
 */
export function parseVoiceExpense(
  transcript: string,
  titles: ExpenseTitle[]
): ParsedVoiceExpense {
  const raw = transcript.trim();
  if (!raw) {
    return {
      amount: null,
      label: '',
      matchedTitleId: null,
      rawTranscript: transcript,
    };
  }

  let working = raw;
  let matchedTitleId: string | null = null;

  // 1. Recherche d'un titre connu dans la phrase (priorité aux noms les plus longs)
  const sortedTitles = [...titles].sort((a, b) => b.name.length - a.name.length);
  const normalizedWorking = normalizeText(working);

  for (const title of sortedTitles) {
    const normalizedTitle = normalizeText(title.name);
    if (!normalizedTitle) continue;
    const idx = normalizedWorking.indexOf(normalizedTitle);
    if (idx !== -1) {
      matchedTitleId = title.id;
      working =
        working.slice(0, idx) + ' ' + working.slice(idx + title.name.length);
      break;
    }
  }

  // 2. Extraction du montant en FCFA (gère les espaces dans les milliers ex. "5 000" ou "10 000")
  let amount: number | null = null;

  const cfaAmountRegex =
    /(\d{1,3}(?:[\s\u00A0]\d{3})+|\d+(?:[.,]\d{1,2})?)\s*(?:francs?\s*cfa|fcfa|f\s*cfa|francs?|cfa|f(?=\s|$))?/i;
  const match = working.match(cfaAmountRegex);

  if (match) {
    const cleanedNumber = match[1].replace(/[\s\u00A0]/g, '').replace(',', '.');
    const numeric = parseFloat(cleanedNumber);
    if (!Number.isNaN(numeric) && numeric > 0) {
      amount = Math.round(numeric * 100) / 100;
      working = working.replace(match[0], ' ');
    }
  }

  // Nettoyage des mots de liaison résiduels en début de libellé
  working = working
    .replace(/\s+/g, ' ')
    .replace(/^(?:pour|de|du|des|d'|en|sur|a|à)\s+/i, '');

  const label = capitalizeFirst(working);

  return {
    amount,
    label,
    matchedTitleId,
    rawTranscript: transcript,
  };
}
