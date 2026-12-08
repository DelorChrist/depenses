import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  BarChart3,
  Check,
  Lock,
  Mic,
  ShieldCheck,
  UserPlus,
  Wallet,
} from 'lucide-react';

export interface AuthUser {
  name: string;
  email: string;
  pin: string;
}

interface SplashAndAuthProps {
  existingAccount: AuthUser | null;
  onAuthenticated: (user: AuthUser) => void;
}

type Stage = 'splash' | 'onboarding' | 'login' | 'register';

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
  const [stage, setStage] = useState<Stage>('splash');
  const [slideIndex, setSlideIndex] = useState(0);

  // Champs formulaires
  const [name, setName] = useState(existingAccount?.name ?? '');
  const [email, setEmail] = useState(existingAccount?.email ?? '');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Splash screen automatique (1.3s) puis transition vers l'onboarding
  useEffect(() => {
    if (stage !== 'splash') return;
    const timer = window.setTimeout(() => {
      setStage('onboarding');
    }, 1300);
    return () => window.clearTimeout(timer);
  }, [stage]);

  // Défilement automatique doux sur les 3 premières slides
  useEffect(() => {
    if (stage !== 'onboarding') return;
    if (slideIndex >= SLIDES.length - 1) return;
    const timer = window.setTimeout(() => {
      setSlideIndex((prev) => Math.min(SLIDES.length - 1, prev + 1));
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [stage, slideIndex]);

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!existingAccount) {
      setFormError('Aucun compte trouvé sur cet appareil. Créez un compte d abord.');
      return;
    }

    if (
      email.trim().toLowerCase() !== existingAccount.email.trim().toLowerCase() ||
      pin.trim() !== existingAccount.pin
    ) {
      setFormError('Identifiant ou code PIN incorrect.');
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
    if (!email.trim() || !email.includes('@')) {
      setFormError('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    if (pin.trim().length < 4) {
      setFormError('Le code PIN doit contenir au moins 4 chiffres.');
      return;
    }
    if (pin !== confirmPin) {
      setFormError('Les deux codes PIN ne correspondent pas.');
      return;
    }

    onAuthenticated({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      pin: pin.trim(),
    });
  };

  // 1. Écran Splash (vert émeraude + logo centré + pilule montante)
  if (stage === 'splash') {
    return (
      <div className="relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-emerald-500 text-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-950 p-2 shadow-2xl">
            <img
              src="./icons/icon-192.png"
              alt="Logo MesDepenses"
              width={64}
              height={64}
              className="h-full w-full rounded-2xl object-cover"
            />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-950">
            MesDepenses
          </span>
        </div>

        <button
          type="button"
          onClick={() => setStage('onboarding')}
          aria-label="Passer l'intro"
          className="absolute bottom-8 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-slate-950/15 text-slate-950 transition hover:bg-slate-950/25"
        >
          <ArrowUp className="h-5 w-5 animate-bounce" aria-hidden="true" />
        </button>
      </div>
    );
  }

  // 2. Écrans Connexion / Création de compte
  if (stage === 'login' || stage === 'register') {
    const isLogin = stage === 'login';

    return (
      <div className="animate-splash-reveal relative flex h-[100dvh] w-full flex-col justify-between overflow-y-auto bg-[#0F172A] px-5 py-6 text-white sm:px-8">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setStage('onboarding');
              setSlideIndex(SLIDES.length - 1);
            }}
            className="mb-6 inline-flex min-h-[40px] w-fit cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Retour</span>
          </button>

          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
              {isLogin ? (
                <Lock className="h-6 w-6" aria-hidden="true" />
              ) : (
                <UserPlus className="h-6 w-6" aria-hidden="true" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                {isLogin ? 'Connexion' : 'Créer un compte'}
              </h1>
              <p className="text-xs text-slate-400">
                {isLogin
                  ? 'Accédez à vos dépenses mensuelles en FCFA'
                  : 'Configurez votre espace personnel en quelques secondes'}
              </p>
            </div>
          </div>

          <form
            onSubmit={isLogin ? handleLoginSubmit : handleRegisterSubmit}
            className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-slate-900/70 p-5"
          >
            {!isLogin && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Nom ou pseudo
                </label>
                <input
                  id="auth-name"
                  type="text"
                  placeholder="Ex. Bagui"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 text-base text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 sm:text-sm"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Adresse e-mail
              </label>
              <input
                id="auth-email"
                type="email"
                placeholder="vous@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 text-base text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="auth-pin"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Code PIN (4 chiffres minimum)
              </label>
              <input
                id="auth-pin"
                type="password"
                inputMode="numeric"
                placeholder="****"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 text-base text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 sm:text-sm"
              />
            </div>

            {!isLogin && (
              <div>
                <label
                  htmlFor="auth-pin-confirm"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Confirmer le code PIN
                </label>
                <input
                  id="auth-pin-confirm"
                  type="password"
                  inputMode="numeric"
                  placeholder="****"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 text-base text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 sm:text-sm"
                />
              </div>
            )}

            {formError && (
              <p role="alert" className="text-xs font-medium text-red-400">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="mt-1 flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 active:scale-[0.99]"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{isLogin ? 'Se connecter' : 'Créer mon compte'}</span>
            </button>
          </form>

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setStage(isLogin ? 'register' : 'login');
              }}
              className="cursor-pointer text-xs font-semibold text-emerald-400 hover:underline"
            >
              {isLogin
                ? 'Pas encore de compte ? Créer un compte'
                : 'Déjà un compte ? Se connecter'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Onboarding interactif (inspiré de la vidéo : barre de progression, visuel flottant, titre en majuscules, pilules vertes en bas)
  const currentSlide = SLIDES[slideIndex];
  const SlideIcon = currentSlide.icon;
  const isLastSlide = slideIndex === SLIDES.length - 1;

  return (
    <div className="animate-splash-reveal relative flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#0F172A] px-5 pb-8 pt-6 text-white sm:px-8">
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
              className={`h-full rounded-full transition-all duration-300 ${
                idx <= slideIndex ? 'w-full bg-emerald-400' : 'w-0 bg-transparent'
              }`}
            />
          </button>
        ))}
      </div>

      {/* Visuel central flottant + texte */}
      <div
        onClick={() => {
          if (!isLastSlide) setSlideIndex((prev) => prev + 1);
        }}
        className="mx-auto flex w-full max-w-md flex-1 cursor-pointer flex-col items-center justify-center text-center"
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

      {/* Boutons du bas (style pilule verte de la vidéo) */}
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
            onClick={() => setSlideIndex(SLIDES.length - 1)}
            className="min-h-[48px] w-full cursor-pointer rounded-full bg-emerald-500 px-5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 active:scale-[0.98]"
          >
            Commencer
          </button>
        )}
      </div>
    </div>
  );
}
