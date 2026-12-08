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
 * - le montant (ex. "45 euros", "12 euros 50", "25,90 €", "30.5")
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

  // 2. Extraction du montant
  let amount: number | null = null;

  // Cas "12 euros 50" ou "12 euro 50" ou "12 € 50"
  const spokenCentsRegex =
    /(\d+)\s*(?:euros?|€)\s*(\d{1,2})(?=\s|$|[.,;!?])/i;
  const spokenMatch = working.match(spokenCentsRegex);

  if (spokenMatch) {
    const euros = parseInt(spokenMatch[1], 10);
    const centsRaw = spokenMatch[2].padEnd(2, '0');
    const cents = parseInt(centsRaw, 10);
    amount = Math.round((euros + cents / 100) * 100) / 100;
    working = working.replace(spokenMatch[0], ' ');
  } else {
    // Cas standard "45 euros", "25,90 €", "30.5", "45"
    const standardAmountRegex =
      /(\d+(?:[.,]\d{1,2})?)\s*(?:euros?|€)?/i;
    const standardMatch = working.match(standardAmountRegex);
    if (standardMatch) {
      const numeric = parseFloat(standardMatch[1].replace(',', '.'));
      if (!Number.isNaN(numeric) && numeric > 0) {
        amount = Math.round(numeric * 100) / 100;
        working = working.replace(standardMatch[0], ' ');
      }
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
