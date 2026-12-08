import type { ExpenseItem, ExpenseTitle } from '../types/expense';

const STORAGE_KEY = 'mes_depenses_data_v2';

export interface StoredData {
  titles: ExpenseTitle[];
  expenses: ExpenseItem[];
}

export function loadStoredData(): StoredData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { titles: [], expenses: [] };
    }
    const parsed = JSON.parse(raw) as Partial<StoredData>;
    if (!Array.isArray(parsed.titles) || !Array.isArray(parsed.expenses)) {
      return { titles: [], expenses: [] };
    }
    return {
      titles: parsed.titles,
      expenses: parsed.expenses,
    };
  } catch {
    return { titles: [], expenses: [] };
  }
}

export function saveStoredData(data: StoredData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function exportDataAsJson(data: StoredData): string {
  return JSON.stringify(data, null, 2);
}

export function parseImportedJson(raw: string): StoredData | null {
  try {
    const parsed = JSON.parse(raw) as Partial<StoredData>;
    if (!Array.isArray(parsed.titles) || !Array.isArray(parsed.expenses)) {
      return null;
    }
    return {
      titles: parsed.titles,
      expenses: parsed.expenses,
    };
  } catch {
    return null;
  }
}
