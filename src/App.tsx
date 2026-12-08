import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, FolderPlus, RefreshCw } from 'lucide-react';
import { BackupModal } from './components/BackupModal';
import { CategoryDetailModal } from './components/CategoryDetailModal';
import { CategoryRow } from './components/CategoryRow';
import { ConfirmModal } from './components/ConfirmModal';
import { HeroCard } from './components/HeroCard';
import { NotificationsModal } from './components/NotificationsModal';
import { ProfileModal, type UserProfile } from './components/ProfileModal';
import { SplashAndAuth, type AuthUser } from './components/SplashAndAuth';
import { TitleFormModal } from './components/TitleFormModal';
import { useExpenses } from './hooks/useExpenses';
import { useNoonNotification } from './hooks/useNoonNotification';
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
const AUTH_ACCOUNT_KEY = 'mes_depenses_auth_account_v1';
const AUTH_SESSION_KEY = 'mes_depenses_auth_session_v1';

export function App() {
  const [savedAccount, setSavedAccount] = useState<AuthUser | null>(() => {
    try {
      const raw = localStorage.getItem(AUTH_ACCOUNT_KEY);
      if (raw) return JSON.parse(raw) as AuthUser;
    } catch {
      // Ignorer
    }
    return null;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUTH_SESSION_KEY) === 'active';
    } catch {
      return false;
    }
  });

  useLayoutEffect(() => {
    if (!isAuthenticated) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', '#FFFFFF');
    }
    document.documentElement.style.backgroundColor = '#FFFFFF';
    document.body.style.backgroundColor = '#FFFFFF';
  }, [isAuthenticated]);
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

  const handleAuthenticated = (user: AuthUser) => {
    setSavedAccount(user);
    setIsAuthenticated(true);
    try {
      localStorage.setItem(AUTH_ACCOUNT_KEY, JSON.stringify(user));
      localStorage.setItem(AUTH_SESSION_KEY, 'active');
    } catch {
      // Ignorer
    }
    if (user.name) {
      handleSaveProfile({ ...profile, name: user.name });
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    try {
      localStorage.removeItem(AUTH_SESSION_KEY);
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

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const { pullDistance, isRefreshing } = usePullToRefresh({
    disabled: hasOpenModal,
    scrollRef: scrollContainerRef,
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

  const {
    isSupported: noonSupported,
    permission: noonPermission,
    enabled: noonEnabled,
    toggleNoonReminder,
    sendTestNotification,
  } = useNoonNotification(monthlyTotal);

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

  if (!isAuthenticated) {
    return (
      <SplashAndAuth
        existingAccount={savedAccount}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  return (
    <div className="relative h-[100dvh] w-full max-w-full overflow-hidden bg-white text-slate-900">
      <div
        ref={scrollContainerRef}
        className={`pwa-safe-top relative mx-auto flex h-full w-full max-w-xl flex-col overflow-y-auto px-4 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6 sm:pt-4 ${
          hasOpenModal ? 'scale-[0.97] opacity-80' : 'scale-100 opacity-100'
        }`}
      >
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

        {/* Section Catégories : fond ardoise clair qui remonte jusqu'au niveau de Mois passé */}
        <section
          aria-label="Catégories de dépenses"
          className={`relative z-0 -mx-4 flex flex-1 flex-col gap-3 rounded-t-[32px] border-t border-slate-200/80 bg-gradient-to-b from-slate-100 to-slate-200/70 px-4 pb-6 transition-all duration-300 ease-out sm:mx-0 sm:rounded-3xl sm:px-5 ${
            showAllCategories ? 'mt-0 pt-5' : '-mt-32 pt-36'
          }`}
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

      <CategoryDetailModal
        title={detailTitle}
        expenses={detailTitleExpenses}
        activeMonth={activeMonth}
        onClose={() => setDetailTitleId(null)}
        onAddExpense={addExpense}
        onDeleteExpense={deleteExpense}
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
        onLogout={handleLogout}
      />

      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        activeMonth={activeMonth}
        monthlyTotal={monthlyTotal}
        monthlyBudget={profile.monthlyBudget}
        expenseCount={monthExpenses.length}
        noonSupported={noonSupported}
        noonEnabled={noonEnabled}
        noonPermission={noonPermission}
        onToggleNoonReminder={toggleNoonReminder}
        onTestNoonNotification={sendTestNotification}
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
