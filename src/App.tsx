import { useCallback, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, FolderPlus, Mic, RefreshCw } from 'lucide-react';
import { BackupModal } from './components/BackupModal';
import { CategoryDetailModal } from './components/CategoryDetailModal';
import { CategoryRow } from './components/CategoryRow';
import { ConfirmModal } from './components/ConfirmModal';
import { HeroCard } from './components/HeroCard';
import { NotificationsModal } from './components/NotificationsModal';
import { ProfileModal, type UserProfile } from './components/ProfileModal';
import { TitleFormModal } from './components/TitleFormModal';
import { VoiceExpenseModal } from './components/VoiceExpenseModal';
import { useExpenses } from './hooks/useExpenses';
import { usePullToRefresh } from './hooks/usePullToRefresh';
import { usePwaInstall } from './hooks/usePwaInstall';
import type { ExpenseTitle } from './types/expense';
import {
  filterExpensesByMonth,
  getCurrentMonthKey,
  getMonthlyTotal,
  getTitleMonthlyTotal,
  shiftMonthKey,
} from './utils/calculations';
import { exportDataAsJson, parseImportedJson } from './utils/storage';

const INITIAL_VISIBLE_CATEGORIES = 5;

export function App() {
  const {
    titles,
    expenses,
    activeMonth,
    setActiveMonth,
    addTitle,
    updateTitle,
    deleteTitle,
    addExpense,
    deleteExpense,
    importData,
  } = useExpenses();

  const { canInstall, promptInstall } = usePwaInstall();

  const [selectedHeroTitleId, setSelectedHeroTitleId] = useState<string | null>(null);
  const [detailTitleId, setDetailTitleId] = useState<string | null>(null);
  const [showAllCategories, setShowAllCategories] = useState(false);

  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isTitleModalOpen, setIsTitleModalOpen] = useState(false);
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const raw = localStorage.getItem('mes_depenses_profile_v1');
      if (raw) return JSON.parse(raw) as UserProfile;
    } catch {
      // Ignorer
    }
    return { name: '', monthlyBudget: null };
  });
  const [editingTitle, setEditingTitle] = useState<ExpenseTitle | null>(null);
  const [deletingTitle, setDeletingTitle] = useState<ExpenseTitle | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const hasOpenModal =
    isVoiceOpen ||
    isTitleModalOpen ||
    isBackupOpen ||
    isProfileOpen ||
    isNotificationsOpen ||
    detailTitleId !== null ||
    deletingTitle !== null;

  const handleSaveProfile = (nextProfile: UserProfile) => {
    setProfile(nextProfile);
    try {
      localStorage.setItem('mes_depenses_profile_v1', JSON.stringify(nextProfile));
    } catch {
      // Ignorer
    }
  };

  const handleForceRefresh = useCallback(async () => {
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          await reg.update();
          if (reg.waiting) {
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
        }
      }
    } catch {
      // Ignorer et recharger directement
    }
    window.location.reload();
  }, []);

  const { pullDistance, isRefreshing } = usePullToRefresh({
    disabled: hasOpenModal,
    onRefresh: handleForceRefresh,
  });

  const monthExpenses = useMemo(
    () => filterExpensesByMonth(expenses, activeMonth),
    [expenses, activeMonth]
  );

  const monthlyTotal = useMemo(
    () => getMonthlyTotal(expenses, activeMonth),
    [expenses, activeMonth]
  );

  const hasNotificationAlert = Boolean(
    profile.monthlyBudget &&
      profile.monthlyBudget > 0 &&
      monthlyTotal / profile.monthlyBudget >= 0.8
  );

  const detailTitle = useMemo(
    () => titles.find((t) => t.id === detailTitleId) ?? null,
    [titles, detailTitleId]
  );

  const detailTitleExpenses = useMemo(() => {
    if (!detailTitle) return [];
    return monthExpenses.filter((e) => e.titleId === detailTitle.id);
  }, [monthExpenses, detailTitle]);

  const visibleTitles = useMemo(() => {
    if (showAllCategories) return titles;
    return titles.slice(0, INITIAL_VISIBLE_CATEGORIES);
  }, [titles, showAllCategories]);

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
    <div className="relative min-h-[100dvh] w-full max-w-full overflow-x-clip bg-white text-slate-900">
      <div className="relative mx-auto flex w-full max-w-xl flex-col gap-5 px-4 pb-24 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 sm:pt-5">
        {(pullDistance > 10 || isRefreshing) && (
          <div
            aria-label="Actualisation"
            className="pointer-events-none fixed left-1/2 top-4 z-50 -translate-x-1/2"
            style={{
              transform: `translateY(${isRefreshing ? 0 : Math.max(0, pullDistance - 24)}px)`,
            }}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-blue-500/35 bg-slate-900/95 shadow-xl shadow-slate-950/60 backdrop-blur-md">
              <RefreshCw
                className={`h-5 w-5 text-blue-400 ${
                  isRefreshing ? 'animate-spin' : ''
                }`}
                style={
                  !isRefreshing
                    ? { transform: `rotate(${Math.min(360, pullDistance * 4)}deg)` }
                    : undefined
                }
                aria-hidden="true"
              />
            </div>
          </div>
        )}

        {statusMessage && (
          <div
            role="status"
            className="rounded-2xl border border-blue-500/30 bg-blue-500/15 px-4 py-2.5 text-center text-sm font-medium text-blue-200"
          >
            {statusMessage}
          </div>
        )}

        {/* Carte supérieure : glisse vers le haut et disparaît quand "Voir tout" est actif */}
        <HeroCard
          activeMonth={activeMonth}
          titles={titles}
          expenses={expenses}
          monthlyTotal={monthlyTotal}
          selectedHeroTitleId={selectedHeroTitleId}
          onSelectHeroTitle={setSelectedHeroTitleId}
          onPrevMonth={() => setActiveMonth(shiftMonthKey(activeMonth, -1))}
          onCurrentMonth={() => setActiveMonth(getCurrentMonthKey())}
          onNewTitle={() => {
            setEditingTitle(null);
            setIsTitleModalOpen(true);
          }}
          profileName={profile.name}
          hasNotificationAlert={hasNotificationAlert}
          onOpenProfile={() => setIsProfileOpen(true)}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          isCollapsed={showAllCategories}
        />

        {/* Section Catégories (5 max par défaut, puis toutes en plein écran au clic sur Voir tout) */}
        <section
          aria-label="Catégories de dépenses"
          className="flex flex-col gap-3 transition-all duration-300 ease-out"
        >
          <div className="flex items-center justify-between px-1">
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              Catégories ({titles.length})
            </h2>

            {titles.length > INITIAL_VISIBLE_CATEGORIES && (
              <button
                type="button"
                onClick={() => setShowAllCategories((v) => !v)}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-blue-600 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span>{showAllCategories ? 'Réduire' : 'Voir tout'}</span>
                {showAllCategories ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            )}
          </div>

          {titles.length === 0 ? (
            <div className="light-card flex flex-col items-center justify-center rounded-2xl p-7 text-center">
              <FolderPlus className="h-9 w-9 text-slate-400" aria-hidden="true" />
              <p className="mt-3 text-base font-semibold text-slate-900">
                Aucune catégorie créée
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Appuyez sur le bouton + pour créer votre premier titre de dépense.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingTitle(null);
                  setIsTitleModalOpen(true);
                }}
                className="mt-4 min-h-[44px] cursor-pointer rounded-full bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                Créer un titre
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {visibleTitles.map((title) => {
                const titleTotal = getTitleMonthlyTotal(
                  expenses,
                  title.id,
                  activeMonth
                );
                const count = monthExpenses.filter(
                  (e) => e.titleId === title.id
                ).length;

                return (
                  <CategoryRow
                    key={title.id}
                    title={title}
                    amount={titleTotal}
                    expenseCount={count}
                    onClick={() => setDetailTitleId(title.id)}
                  />
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Bouton micro flottant pour dicter une dépense rapidement */}
      <button
        type="button"
        onClick={() => setIsVoiceOpen(true)}
        aria-label="Note vocale rapide"
        title="Note vocale rapide"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-emerald-600 text-white shadow-xl shadow-slate-900/30 transition hover:bg-emerald-500 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
      >
        <Mic className="h-6 w-6" aria-hidden="true" />
      </button>

      <CategoryDetailModal
        title={detailTitle}
        expenses={detailTitleExpenses}
        activeMonth={activeMonth}
        onClose={() => setDetailTitleId(null)}
        onAddExpense={addExpense}
        onDeleteExpense={deleteExpense}
        onOpenVoice={() => setIsVoiceOpen(true)}
        onEditTitle={() => {
          if (detailTitle) {
            setEditingTitle(detailTitle);
            setIsTitleModalOpen(true);
          }
        }}
        onDeleteTitle={() => {
          if (detailTitle) {
            setDeletingTitle(detailTitle);
          }
        }}
      />

      <VoiceExpenseModal
        isOpen={isVoiceOpen}
        titles={titles}
        defaultTitleId={detailTitle?.id ?? selectedHeroTitleId ?? titles[0]?.id ?? null}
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

      <BackupModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
        onExportJson={handleExport}
        onImportJson={handleImport}
        onForceRefresh={handleForceRefresh}
        canInstallPwa={canInstall}
        onInstallPwa={promptInstall}
      />

      <ProfileModal
        isOpen={isProfileOpen}
        profile={profile}
        onClose={() => setIsProfileOpen(false)}
        onSave={handleSaveProfile}
      />

      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        activeMonth={activeMonth}
        monthlyTotal={monthlyTotal}
        monthlyBudget={profile.monthlyBudget}
        expenseCount={monthExpenses.length}
      />

      <ConfirmModal
        isOpen={deletingTitle !== null}
        title="Supprimer cette catégorie ?"
        message={
          deletingTitle
            ? `La catégorie "${deletingTitle.name}" et toutes ses dépenses associées seront supprimées.`
            : ''
        }
        onCancel={() => setDeletingTitle(null)}
        onConfirm={() => {
          if (deletingTitle) {
            deleteTitle(deletingTitle.id);
            if (detailTitleId === deletingTitle.id) setDetailTitleId(null);
            if (selectedHeroTitleId === deletingTitle.id) setSelectedHeroTitleId(null);
            setDeletingTitle(null);
          }
        }}
      />
    </div>
  );
}

export default App;
