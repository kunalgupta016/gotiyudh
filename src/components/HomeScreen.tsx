import { BookOpen, Download, ExternalLink, Film, Play, Settings } from 'lucide-react';

interface HomeScreenProps {
  onPlay: () => void;
  onHowToPlay: () => void;
  onWatchTutorial: () => void;
  onSettings: () => void;
  canInstallPWA: boolean;
  onInstallPWA: () => void;
}

export function HomeScreen({
  onPlay,
  onHowToPlay,
  onWatchTutorial,
  onSettings,
  canInstallPWA,
  onInstallPWA,
}: HomeScreenProps) {
  return (
    <div className="fixed inset-0 z-20 flex flex-col items-center justify-between p-5 sm:p-8 bg-gradient-to-b from-black/55 via-black/25 to-black/75 pointer-events-auto">
      {/* Top Badge */}
      <div className="mt-2 sm:mt-4 px-4 py-1.5 rounded-full bg-amber-950/75 border border-amber-400/30 backdrop-blur-md text-amber-200 text-xs sm:text-sm font-medium tracking-widest uppercase shadow-lg">
        Bharatiya Gaav Edition
      </div>

      {/* Center Title & Actions */}
      <div className="flex flex-col items-center text-center max-w-md w-full">
        <h1 className="text-5xl sm:text-6xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]">
          GOTI YUDH
        </h1>
        <p className="mt-2 text-sm sm:text-base text-amber-100/85 font-medium drop-shadow">
          Traditional Indian Village Strategy Board Game
        </p>

        <div className="mt-8 w-full space-y-3">
          <button
            onClick={onPlay}
            className="w-full flex items-center justify-center gap-3 py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-600 via-amber-500 to-amber-400 hover:from-amber-500 hover:to-amber-300 text-amber-950 font-extrabold text-lg tracking-wide shadow-xl shadow-amber-900/50 transition transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <Play className="w-6 h-6 fill-current" />
            PLAY MATCH
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onHowToPlay}
              className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#2a160f]/85 hover:bg-[#3a1f15]/90 border border-amber-500/30 backdrop-blur-md text-amber-100 font-semibold text-sm sm:text-base shadow-lg transition active:scale-95"
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              How to Play
            </button>

            <button
              onClick={onSettings}
              className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#2a160f]/85 hover:bg-[#3a1f15]/90 border border-amber-500/30 backdrop-blur-md text-amber-100 font-semibold text-sm sm:text-base shadow-lg transition active:scale-95"
            >
              <Settings className="w-4 h-4 text-amber-400" />
              Settings
            </button>
          </div>

          <button
            onClick={onWatchTutorial}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 backdrop-blur-md text-amber-200 font-semibold text-xs sm:text-sm shadow-lg transition active:scale-95"
          >
            <Film className="w-4 h-4 text-amber-400" />
            Watch 15s Video Tutorial
          </button>

          <a
            href="https://kunalgupta.itch.io/goti-yudh"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#fa5c5c]/20 hover:bg-[#fa5c5c]/30 border border-[#fa5c5c]/40 backdrop-blur-md text-amber-100 font-semibold text-xs sm:text-sm shadow-lg transition active:scale-95"
          >
            <ExternalLink className="w-4 h-4 text-[#ff7b7b]" />
            Also Play on itch.io
          </a>

          {canInstallPWA && (
            <button
              onClick={onInstallPWA}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-700/85 hover:bg-emerald-600/90 border border-emerald-400/40 backdrop-blur-md text-emerald-50 font-semibold text-sm shadow-lg transition active:scale-95"
            >
              <Download className="w-4 h-4" />
              Install Mobile App (Offline Ready)
            </button>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="text-xs text-amber-200/60 text-center">
        9 Red vs 9 Blue &bull; Handcrafted 3D Chaupal Experience
      </div>
    </div>
  );
}
