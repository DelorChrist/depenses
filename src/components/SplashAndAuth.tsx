import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BarChart3,
  Eye,
  EyeOff,
  Mic,
  ShieldCheck,
  Wallet,
} from 'lucide-react';

export interface AuthUser {
  name: string;
  phone: string;
  pin: string;
}

interface SplashAndAuthProps {
  existingAccount: AuthUser | null;
  onAuthenticated: (user: AuthUser) => void;
}

type Stage = 'splash' | 'onboarding' | 'login' | 'register';

const STAGE_STORAGE_KEY = 'mes_depenses_auth_stage_v1';

const SLIDES = [
  {
    id: 'titles',
    title: 'TOUTES VOS DÉPENSES PAR TITRE',
    subtitle:
      'Créez vos propres catégories et suivez chaque franc CFA dépensé en un coup d oeil.',
    icon: Wallet,
    gradient: 'from-blue-500 via-indigo-500 to-cyan-400',
  },
  {
    id: 'voice',
    title: 'NOTE VOCALE ULTRA RAPIDE',
    subtitle:
      'Dictez simplement votre dépense à voix haute, le montant et le libellé sont extraits.',
    icon: Mic,
    gradient: 'from-emerald-500 via-teal-400 to-cyan-400',
  },
  {
    id: 'monthly',
    title: 'COMPTEUR MENSUEL AUTOMATIQUE',
    subtitle:
      'Votre total repart à 0 FCFA chaque début de mois tout en conservant votre historique.',
    icon: BarChart3,
    gradient: 'from-violet-500 via-blue-500 to-emerald-400',
  },
  {
    id: 'security',
    title: 'UN SEUL COMPTE POUR TOUT SUIVRE',
    subtitle:
      'Connectez-vous ou créez votre espace personnel sécurisé en quelques secondes.',
    icon: ShieldCheck,
    gradient: 'from-emerald-400 via-blue-500 to-indigo-500',
  },
];

export function SplashAndAuth({
  existingAccount,
  onAuthenticated,
}: SplashAndAuthProps) {
  const [stage, setStageState] = useState<Stage>(() => {
    try {
      const saved = sessionStorage.getItem(STAGE_STORAGE_KEY) as Stage | null;
      if (saved === 'onboarding' || saved === 'login' || saved === 'register') {
        return saved;
      }
    } catch {
      // Ignorer
    }
    return 'splash';
  });

  const setStage = (next: Stage) => {
    setStageState(next);
    try {
      sessionStorage.setItem(STAGE_STORAGE_KEY, next);
    } catch {
      // Ignorer
    }
  };

  const [isOpeningBreach, setIsOpeningBreach] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  // Champs formulaires (Nom / Pseudo, Téléphone, Code secret)
  const [name, setName] = useState(existingAccount?.name ?? '');
  const [phone, setPhone] = useState(existingAccount?.phone ?? '');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleOpenBreach = () => {
    if (isOpeningBreach) return;
    setIsOpeningBreach(true);
    window.setTimeout(() => {
      setStage('onboarding');
      setIsOpeningBreach(false);
    }, 900);
  };

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!existingAccount) {
      setFormError('Aucun compte trouvé sur cet appareil. Créez un compte d abord.');
      return;
    }

    if (
      name.trim().toLowerCase() !== existingAccount.name.trim().toLowerCase() ||
      pin.trim() !== existingAccount.pin
    ) {
      setFormError('Pseudo ou code secret incorrect.');
      return;
    }

    onAuthenticated(existingAccount);
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError('Veuillez saisir votre nom ou pseudo.');
      return;
    }
    if (phone.trim().length < 6) {
      setFormError('Veuillez saisir un numéro de téléphone valide.');
      return;
    }
    if (pin.trim().length < 4) {
      setFormError('Le code secret doit contenir au moins 4 chiffres.');
      return;
    }
    if (pin !== confirmPin) {
      setFormError('Les deux codes secrets ne correspondent pas.');
      return;
    }

    onAuthenticated({
      name: name.trim(),
      phone: phone.trim(),
      pin: pin.trim(),
    });
  };

  // 1. Écran Splash avec ouverture en brèche au clic sur la grande flèche / Suivant
  if (stage === 'splash') {
    return (
      <div className="relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-emerald-500 text-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-slate-950 p-2.5 shadow-2xl">
            <img
              src="./icons/icon-192.png"
              alt="Logo MesDepenses"
              width={76}
              height={76}
              className="h-full w-full rounded-2xl object-cover"
            />
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-slate-950">
            Mes Depenses
          </span>
        </div>

        {/* Grande flèche seule en bas */}
        <div className="absolute bottom-[max(2.5rem,env(safe-area-inset-bottom))] flex flex-col items-center">
          <button
            type="button"
            onClick={handleOpenBreach}
            aria-label="Suivant"
            className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full bg-slate-950 text-emerald-400 shadow-2xl transition duration-200 hover:scale-105 active:scale-95"
          >
            <ArrowUp className="h-8 w-8 stroke-[2.5]" aria-hidden="true" />
          </button>
        </div>

        {/* Calque d'animation d'ouverture en brèche vers le haut */}
        {isOpeningBreach && (
          <div
            aria-hidden="true"
            className="animate-breach-open pointer-events-none absolute inset-0 z-20 bg-[#0F172A]"
          />
        )}
      </div>
    );
  }

  // 2. Écrans Connexion / Création de compte (en-tête bleu nuit + carte blanche arrondie)
  if (stage === 'login' || stage === 'register') {
    const isLogin = stage === 'login';

    return (
      <div className="animate-slide-step relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#0F172A] text-white">
        {/* Formes géométriques subtiles en arrière-plan de l'en-tête */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[42dvh] overflow-hidden"
        >
          <div className="absolute -right-12 -top-10 h-56 w-56 rotate-12 rounded-3xl bg-blue-600/15" />
          <div className="absolute left-1/3 top-8 h-48 w-48 -rotate-12 rounded-3xl bg-blue-500/10" />
        </div>

        {/* Zone haute bleu nuit (45% de l'écran) */}
        <div className="relative mx-auto flex h-[45dvh] w-full max-w-md shrink-0 flex-col justify-between px-6 pb-8 pt-[max(1.25rem,env(safe-area-inset-top))] sm:pt-8">
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setStage('onboarding');
              setSlideIndex(SLIDES.length - 1);
            }}
            className="mb-6 inline-flex min-h-[40px] w-fit cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Retour</span>
          </button>

          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              {isLogin ? 'Connexion' : 'Créer un compte'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              {isLogin
                ? 'Accédez à vos dépenses'
                : 'Commencez en quelques secondes'}
            </p>
          </div>
        </div>

        {/* Feuille blanche arrondie en bas */}
        <div className="relative flex flex-1 flex-col overflow-y-auto rounded-t-[32px] bg-white px-6 pb-8 pt-8 text-slate-900 shadow-2xl">
          <form
            onSubmit={isLogin ? handleLoginSubmit : handleRegisterSubmit}
            className="mx-auto flex w-full max-w-md flex-col gap-4"
          >
            <div>
              <label htmlFor="auth-name" className="sr-only">
                Nom / Pseudo
              </label>
              <input
                id="auth-name"
                type="text"
                placeholder="Nom / Pseudo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-h-[50px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-blue-600/20 sm:text-sm"
              />
            </div>

            {!isLogin && (
              <div>
                <label htmlFor="auth-phone" className="sr-only">
                  Numéro de téléphone
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  inputMode="tel"
                  placeholder="Numéro de téléphone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="min-h-[50px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-blue-600/20 sm:text-sm"
                />
              </div>
            )}

            <div className="relative">
              <label htmlFor="auth-pin" className="sr-only">
                Code secret
              </label>
              <input
                id="auth-pin"
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                placeholder="Code secret"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="min-h-[50px] w-full rounded-xl border border-slate-300 bg-white pl-4 pr-12 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-blue-600/20 sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label={
                  showPin ? 'Masquer le code secret' : 'Afficher le code secret'
                }
                className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:text-slate-700"
              >
                {showPin ? (
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Eye className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>

            {!isLogin && (
              <div>
                <label htmlFor="auth-pin-confirm" className="sr-only">
                  Confirmer le code secret
                </label>
                <input
                  id="auth-pin-confirm"
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  placeholder="Confirmer le code secret"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value)}
                  className="min-h-[50px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-blue-600/20 sm:text-sm"
                />
              </div>
            )}

            {formError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="mt-2 flex min-h-[50px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#0F172A] px-5 text-sm font-bold text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-800 active:scale-[0.99]"
            >
              {isLogin ? 'Se connecter' : 'Créer un compte'}
            </button>
          </form>

          <div className="mx-auto mt-5 w-full max-w-md text-center">
            <p className="text-xs text-slate-500">
              {isLogin ? 'Pas encore de compte ?' : 'Déjà un compte ?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setFormError(null);
                  setStage(isLogin ? 'register' : 'login');
                }}
                className="cursor-pointer font-bold text-blue-700 hover:underline"
              >
                {isLogin ? 'Créer un compte' : 'Se connecter'}
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 3. Onboarding manuel avec animations lentes entre chaque étape
  const currentSlide = SLIDES[slideIndex];
  const SlideIcon = currentSlide.icon;
  const isLastSlide = slideIndex === SLIDES.length - 1;

  return (
    <div className="relative flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#0F172A] px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] text-white sm:px-8">
      {/* Barre de progression segmentée en haut */}
      <div className="mx-auto flex w-full max-w-md items-center gap-1.5">
        {SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`Étape ${idx + 1}`}
            onClick={() => setSlideIndex(idx)}
            className="h-1.5 flex-1 cursor-pointer overflow-hidden rounded-full bg-white/15"
          >
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out ${
                idx <= slideIndex ? 'w-full bg-emerald-400' : 'w-0 bg-transparent'
              }`}
            />
          </button>
        ))}
      </div>

      {/* Visuel central animé à chaque changement d'étape */}
      <div
        key={currentSlide.id}
        className="animate-slide-step mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center text-center"
      >
        <div className="animate-float-slow relative mb-8 flex h-44 w-44 items-center justify-center">
          <div
            className={`absolute inset-0 rounded-full bg-gradient-to-tr ${currentSlide.gradient} opacity-25 blur-2xl`}
          />
          <div
            className={`relative flex h-32 w-32 items-center justify-center rounded-[36px] bg-gradient-to-br ${currentSlide.gradient} p-1 shadow-2xl`}
          >
            <div className="flex h-full w-full items-center justify-center rounded-[32px] bg-slate-950/85 backdrop-blur-md">
              <SlideIcon className="h-14 w-14 text-white" aria-hidden="true" />
            </div>
          </div>
        </div>

        <h1 className="text-2xl font-extrabold uppercase leading-tight tracking-tight text-white sm:text-3xl">
          {currentSlide.title}
        </h1>
        <p className="mt-3 max-w-xs text-sm text-slate-300">
          {currentSlide.subtitle}
        </p>
      </div>

      {/* Bouton Suivant (manuel) ou Connexion / Création de compte à la dernière étape */}
      <div className="mx-auto flex w-full max-w-md flex-col gap-3">
        {isLastSlide ? (
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setStage('login');
              }}
              className="min-h-[48px] cursor-pointer rounded-full bg-emerald-500 px-4 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 active:scale-[0.98]"
            >
              Se connecter
            </button>
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setStage('register');
              }}
              className="min-h-[48px] cursor-pointer rounded-full bg-emerald-500 px-4 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 active:scale-[0.98]"
            >
              Créer un compte
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setSlideIndex((prev) => Math.min(SLIDES.length - 1, prev + 1))}
            className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 active:scale-[0.98]"
          >
            <span>Suivant</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
