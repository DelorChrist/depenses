import { useCallback, useEffect, useState } from 'react';
import type { AccentColor, ExpenseItem, ExpenseTitle, IconName } from '../types/expense';
import { getCurrentMonthKey } from '../utils/calculations';
import { loadStoredData, saveStoredData, type StoredData } from '../utils/storage';

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useExpenses() {
  const [data, setData] = useState<StoredData>(() => loadStoredData());
  const [activeMonth, setActiveMonth] = useState<string>(() => getCurrentMonthKey());
  const [selectedTitleId, setSelectedTitleId] = useState<string | null>(() => {
    const initial = loadStoredData();
    return initial.titles[0]?.id ?? null;
  });

  useEffect(() => {
    saveStoredData(data);
  }, [data]);

  const addTitle = useCallback(
    (name: string, icon: IconName, color: AccentColor) => {
      const trimmed = name.trim();
      if (!trimmed) return null;
      const newTitle: ExpenseTitle = {
        id: generateId('title'),
        name: trimmed,
        icon,
        color,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        titles: [...prev.titles, newTitle],
      }));
      setSelectedTitleId(newTitle.id);
      return newTitle;
    },
    []
  );

  const updateTitle = useCallback(
    (id: string, name: string, icon: IconName, color: AccentColor) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setData((prev) => ({
        ...prev,
        titles: prev.titles.map((t) =>
          t.id === id ? { ...t, name: trimmed, icon, color } : t
        ),
      }));
    },
    []
  );

  const deleteTitle = useCallback((id: string) => {
    setData((prev) => {
      const remainingTitles = prev.titles.filter((t) => t.id !== id);
      const remainingExpenses = prev.expenses.filter((e) => e.titleId !== id);
      return {
        titles: remainingTitles,
        expenses: remainingExpenses,
      };
    });
    setSelectedTitleId((current) => (current === id ? null : current));
  }, []);

  const addExpense = useCallback(
    (params: {
      titleId: string;
      amount: number;
      label: string;
      date: string;
      isVoiceNote?: boolean;
    }) => {
      const roundedAmount = Math.round(params.amount * 100) / 100;
      if (roundedAmount <= 0 || Number.isNaN(roundedAmount)) return null;
      const newExpense: ExpenseItem = {
        id: generateId('exp'),
        titleId: params.titleId,
        amount: roundedAmount,
        label: params.label.trim() || 'Dépense',
        date: params.date,
        createdAt: new Date().toISOString(),
        isVoiceNote: params.isVoiceNote,
      };
      setData((prev) => ({
        ...prev,
        expenses: [newExpense, ...prev.expenses],
      }));
      setSelectedTitleId(params.titleId);
      return newExpense;
    },
    []
  );

  const deleteExpense = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  }, []);

  const importData = useCallback((imported: StoredData) => {
    setData(imported);
    setSelectedTitleId(imported.titles[0]?.id ?? null);
  }, []);

  return {
    titles: data.titles,
    expenses: data.expenses,
    activeMonth,
    setActiveMonth,
    selectedTitleId,
    setSelectedTitleId,
    addTitle,
    updateTitle,
    deleteTitle,
    addExpense,
    deleteExpense,
    importData,
  };
}
