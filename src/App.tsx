import { useCallback, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, FolderPlus, RefreshCw } from 'lucide-react';
import { BackupModal } from './components/BackupModal';
import { BottomDock } from './components/BottomDock';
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

  const { pullDistance, isReady, isRefreshing } = usePullToRefresh({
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
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#0F172A] text-white">
      {/* Lueur d'arrière-plan subtile */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-blue-700/20 blur-3xl" />
        <div className="absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-emerald-600/15 blur-3xl" />
      </div>

      <div className="relative mx-auto flex w-full max-w-xl flex-col gap-5 px-4 pb-28 pt-4 sm:px-6 sm:pt-6">
        {(pullDistance > 10 || isRefreshing) && (
          <div
            aria-live="polite"
            className="flex items-center justify-center gap-2 rounded-full border border-blue-500/30 bg-slate-900/90 px-4 py-2 text-xs font-semibold text-blue-200 shadow-lg transition-all duration-150"
            style={{
              transform: `translateY(${isRefreshing ? 0 : Math.max(0, pullDistance - 24)}px)`,
            }}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-blue-400 ${
                isRefreshing || isReady ? 'animate-spin' : ''
              }`}
              aria-hidden="true"
            />
            <span>
              {isRefreshing
                ? 'Actualisation en cours...'
                : isReady
                ? 'Relâchez pour actualiser'
                : 'Glissez pour actualiser'}
            </span>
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
          onOpenVoice={() => setIsVoiceOpen(true)}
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
            <h2 className="text-base font-bold text-white sm:text-lg">
              Catégories ({titles.length})
            </h2>

            {titles.length > INITIAL_VISIBLE_CATEGORIES && (
              <button
                type="button"
                onClick={() => setShowAllCategories((v) => !v)}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-blue-400 transition hover:bg-white/10 hover:text-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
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
            <div className="glass-card flex flex-col items-center justify-center rounded-2xl p-7 text-center">
              <FolderPlus className="h-9 w-9 text-slate-500" aria-hidden="true" />
              <p className="mt-3 text-base font-semibold text-white">
                Aucune catégorie créée
              </p>
              <p className="mt-1 text-sm text-slate-400">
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

      {/* Dock flottant centré en bas (style maquette) */}
      <BottomDock
        onHome={() => {
          setShowAllCategories(false);
          setDetailTitleId(null);
        }}
        onVoice={() => setIsVoiceOpen(true)}
        onNewTitle={() => {
          setEditingTitle(null);
          setIsTitleModalOpen(true);
        }}
        onBackup={() => setIsBackupOpen(true)}
      />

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
