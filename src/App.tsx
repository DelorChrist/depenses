import { useMemo, useState } from 'react';
import { FolderPlus, Mic } from 'lucide-react';
import { ConfirmModal } from './components/ConfirmModal';
import { ExpenseList } from './components/ExpenseList';
import { HeaderSummary } from './components/HeaderSummary';
import { TitleCard } from './components/TitleCard';
import { TitleFormModal } from './components/TitleFormModal';
import { VoiceExpenseModal } from './components/VoiceExpenseModal';
import { useExpenses } from './hooks/useExpenses';
import { usePwaInstall } from './hooks/usePwaInstall';
import type { ExpenseTitle } from './types/expense';
import {
  filterExpensesByMonth,
  getMonthlyTotal,
  getTitleMonthlyTotal,
} from './utils/calculations';
import { exportDataAsJson, parseImportedJson } from './utils/storage';

export function App() {
  const {
    titles,
    expenses,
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
  } = useExpenses();

  const { canInstall, promptInstall } = usePwaInstall();

  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isTitleModalOpen, setIsTitleModalOpen] = useState(false);
  const [editingTitle, setEditingTitle] = useState<ExpenseTitle | null>(null);
  const [deletingTitle, setDeletingTitle] = useState<ExpenseTitle | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const monthExpenses = useMemo(
    () => filterExpensesByMonth(expenses, activeMonth),
    [expenses, activeMonth]
  );

  const monthlyTotal = useMemo(
    () => getMonthlyTotal(expenses, activeMonth),
    [expenses, activeMonth]
  );

  const selectedTitle = useMemo(
    () => titles.find((t) => t.id === selectedTitleId) ?? titles[0] ?? null,
    [titles, selectedTitleId]
  );

  const selectedTitleExpenses = useMemo(() => {
    if (!selectedTitle) return [];
    return monthExpenses.filter((e) => e.titleId === selectedTitle.id);
  }, [monthExpenses, selectedTitle]);

  const handleExport = () => {
    const json = exportDataAsJson({ titles, expenses });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mes-depenses-${activeMonth}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Sauvegarde JSON téléchargée.');
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseImportedJson(text);
      if (!parsed) {
        setStatusMessage('Fichier JSON invalide.');
      } else {
        importData(parsed);
        setStatusMessage('Données importées avec succès.');
      }
    } catch {
      setStatusMessage('Impossible de lire le fichier.');
    }
    setTimeout(() => setStatusMessage(null), 3000);
  };

  return (
    <div className="relative min-h-screen bg-[#0F172A] text-white">
      {/* Lueur d'arrière-plan subtile pour Glassmorphism */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-700/20 blur-3xl" />
        <div className="absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-emerald-600/15 blur-3xl" />
      </div>

      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-10">
        <HeaderSummary
          activeMonth={activeMonth}
          monthlyTotal={monthlyTotal}
          expenseCount={monthExpenses.length}
          onChangeMonth={setActiveMonth}
          onOpenVoiceModal={() => setIsVoiceOpen(true)}
          onOpenNewTitle={() => {
            setEditingTitle(null);
            setIsTitleModalOpen(true);
          }}
          onExportJson={handleExport}
          onImportJson={handleImport}
          canInstallPwa={canInstall}
          onInstallPwa={promptInstall}
        />

        {statusMessage && (
          <div
            role="status"
            className="rounded-xl border border-blue-500/30 bg-blue-500/15 px-4 py-2.5 text-sm font-medium text-blue-200"
          >
            {statusMessage}
          </div>
        )}

        <main className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Colonne des titres de dépenses */}
          <section
            aria-label="Titres de dépenses"
            className="flex flex-col gap-3.5 lg:col-span-5"
          >
            <div className="flex items-center justify-between px-1">
              <h2 className="text-base font-semibold text-slate-200">
                Mes titres ({titles.length})
              </h2>
            </div>

            {titles.length === 0 ? (
              <div className="glass-card flex flex-col items-center justify-center rounded-2xl p-8 text-center">
                <FolderPlus className="h-10 w-10 text-slate-500" aria-hidden="true" />
                <p className="mt-3 text-base font-semibold text-white">
                  Aucun titre créé
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  Créez un titre comme "Permis de conduire" pour commencer.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingTitle(null);
                    setIsTitleModalOpen(true);
                  }}
                  className="mt-4 min-h-[44px] cursor-pointer rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-500"
                >
                  Créer un titre
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {titles.map((title) => {
                  const titleTotal = getTitleMonthlyTotal(
                    expenses,
                    title.id,
                    activeMonth
                  );
                  const count = monthExpenses.filter(
                    (e) => e.titleId === title.id
                  ).length;
                  return (
                    <TitleCard
                      key={title.id}
                      title={title}
                      titleTotal={titleTotal}
                      monthlyTotal={monthlyTotal}
                      expenseCount={count}
                      isSelected={selectedTitle?.id === title.id}
                      onSelect={() => setSelectedTitleId(title.id)}
                      onQuickAdd={() => {
                        setSelectedTitleId(title.id);
                        document.getElementById('quick-amount')?.focus();
                      }}
                      onEdit={() => {
                        setEditingTitle(title);
                        setIsTitleModalOpen(true);
                      }}
                      onDelete={() => setDeletingTitle(title)}
                    />
                  );
                })}
              </div>
            )}
          </section>

          {/* Colonne détail des dépenses du titre sélectionné */}
          <div className="lg:col-span-7">
            <ExpenseList
              selectedTitle={selectedTitle}
              expenses={selectedTitleExpenses}
              activeMonth={activeMonth}
              onAddExpense={addExpense}
              onDeleteExpense={deleteExpense}
              onOpenVoiceForTitle={() => setIsVoiceOpen(true)}
            />
          </div>
        </main>
      </div>

      {/* Bouton flottant mobile pour dictée vocale ultra rapide */}
      <div className="fixed bottom-5 right-5 z-40 sm:hidden">
        <button
          type="button"
          onClick={() => setIsVoiceOpen(true)}
          aria-label="Note vocale rapide"
          className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-emerald-600 text-white shadow-xl shadow-emerald-950/70 ring-2 ring-emerald-400/40 transition active:scale-95"
        >
          <Mic className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>

      <VoiceExpenseModal
        isOpen={isVoiceOpen}
        titles={titles}
        defaultTitleId={selectedTitle?.id ?? null}
        onClose={() => setIsVoiceOpen(false)}
        onSave={addExpense}
      />

      <TitleFormModal
        isOpen={isTitleModalOpen}
        editingTitle={editingTitle}
        onClose={() => {
          setIsTitleModalOpen(false);
          setEditingTitle(null);
        }}
        onSave={(name, icon, color) => {
          if (editingTitle) {
            updateTitle(editingTitle.id, name, icon, color);
          } else {
            addTitle(name, icon, color);
          }
        }}
      />

      <ConfirmModal
        isOpen={deletingTitle !== null}
        title="Supprimer ce titre ?"
        message={
          deletingTitle
            ? `Le titre "${deletingTitle.name}" et toutes ses dépenses associées seront supprimés.`
            : ''
        }
        onCancel={() => setDeletingTitle(null)}
        onConfirm={() => {
          if (deletingTitle) {
            deleteTitle(deletingTitle.id);
            setDeletingTitle(null);
          }
        }}
      />
    </div>
  );
}

export default App;
