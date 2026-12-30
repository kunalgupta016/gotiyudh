export interface UserSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  graphicsQuality: 'auto' | 'high' | 'medium';
  redPlayerName: string;
  bluePlayerName: string;
  hasSeenTutorial: boolean;
}

const STORAGE_KEY = 'gotiyudh_settings_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  musicEnabled: true,
  sfxEnabled: true,
  graphicsQuality: 'auto',
  redPlayerName: 'Arjun (Red)',
  bluePlayerName: 'Vikram (Blue)',
  hasSeenTutorial: false,
};

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}
