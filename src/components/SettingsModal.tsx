import { Music, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import type { UserSettings } from '../utils/storage';

interface SettingsModalProps {
  settings: UserSettings;
  onUpdate: (next: UserSettings) => void;
  onClose: () => void;
}

export function SettingsModal({ settings, onUpdate, onClose }: SettingsModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-amber-500/35 bg-gradient-to-b from-[#2b1710] to-[#1a0d09] text-amber-50 shadow-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-amber-500/20 pb-3 mb-5">
          <h2 className="text-xl font-bold text-amber-300">Settings</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-amber-950/70 hover:bg-amber-900/80 text-amber-200 transition active:scale-95"
            aria-label="Close settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Music Toggle */}
          <div className="flex items-center justify-between rounded-xl bg-black/30 border border-amber-500/15 p-4">
            <div className="flex items-center gap-3">
              <Music className="w-5 h-5 text-amber-400" />
              <div>
                <div className="font-semibold">Village Ambience &amp; Music</div>
                <div className="text-xs text-amber-200/70">Peaceful rural flute &amp; tanpura</div>
              </div>
            </div>
            <button
              onClick={() => onUpdate({ ...settings, musicEnabled: !settings.musicEnabled })}
              className={`px-4 py-1.5 rounded-full font-semibold text-sm transition ${
                settings.musicEnabled
                  ? 'bg-amber-500 text-amber-950'
                  : 'bg-stone-800 text-stone-400'
              }`}
            >
              {settings.musicEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* SFX Toggle */}
          <div className="flex items-center justify-between rounded-xl bg-black/30 border border-amber-500/15 p-4">
            <div className="flex items-center gap-3">
              {settings.sfxEnabled ? (
                <Volume2 className="w-5 h-5 text-amber-400" />
              ) : (
                <VolumeX className="w-5 h-5 text-stone-400" />
              )}
              <div>
                <div className="font-semibold">Sound Effects</div>
                <div className="text-xs text-amber-200/70">Wooden taps, captures &amp; chimes</div>
              </div>
            </div>
            <button
              onClick={() => onUpdate({ ...settings, sfxEnabled: !settings.sfxEnabled })}
              className={`px-4 py-1.5 rounded-full font-semibold text-sm transition ${
                settings.sfxEnabled
                  ? 'bg-amber-500 text-amber-950'
                  : 'bg-stone-800 text-stone-400'
              }`}
            >
              {settings.sfxEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Graphics Quality */}
          <div className="rounded-xl bg-black/30 border border-amber-500/15 p-4">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <div>
                <div className="font-semibold">3D Graphics Quality</div>
                <div className="text-xs text-amber-200/70">Adjust for battery or older phones</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['auto', 'high', 'medium'] as const).map((q) => (
                <button
                  key={q}
                  onClick={() => onUpdate({ ...settings, graphicsQuality: q })}
                  className={`py-2 rounded-lg text-sm font-semibold capitalize transition ${
                    settings.graphicsQuality === q
                      ? 'bg-amber-500 text-amber-950 shadow'
                      : 'bg-amber-950/60 text-amber-200 hover:bg-amber-900/60'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-amber-950 font-bold text-base shadow-lg transition active:scale-[0.98]"
        >
          Done
        </button>
      </div>
    </div>
  );
}
