import { FolderPlus, Home, Mic, Settings } from 'lucide-react';

interface BottomDockProps {
  onHome: () => void;
  onVoice: () => void;
  onNewTitle: () => void;
  onBackup: () => void;
}

export function BottomDock({
  onHome,
  onVoice,
  onNewTitle,
  onBackup,
}: BottomDockProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom)]">
      <nav
        aria-label="Navigation principale"
        className="glass-panel pointer-events-auto flex items-center gap-2 rounded-full px-3 py-1.5 shadow-2xl shadow-slate-950/80"
      >
        <button
          type="button"
          onClick={onHome}
          aria-label="Accueil"
          title="Accueil"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <Home className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onVoice}
          aria-label="Note vocale rapide"
          title="Note vocale"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-emerald-400 transition hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <Mic className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onNewTitle}
          aria-label="Nouveau titre de dépense"
          title="Nouveau titre"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-blue-400 transition hover:bg-blue-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <FolderPlus className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onBackup}
          aria-label="Sauvegarde et options"
          title="Sauvegarde"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <Settings className="h-5 w-5" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
