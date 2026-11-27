import { AppSettings } from '@/types';

import { storage, STORAGE_KEYS } from './storage';

const ENV_API_URL =
  typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_URL
    ? process.env.EXPO_PUBLIC_API_URL.trim()
    : '';

const DEFAULT_SETTINGS: AppSettings = {
  remindersEnabled: true,
  apiBaseUrl: ENV_API_URL,
};

export const settingsService = {
  async getSettings(): Promise<AppSettings> {
    const stored = await storage.getItem<Partial<AppSettings>>(STORAGE_KEYS.SETTINGS);
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
    };
  },

  updateSettings(partial: Partial<AppSettings>): Promise<AppSettings> {
    return storage.runExclusive(async () => {
      const current = await this.getSettings();
      const next: AppSettings = {
        ...current,
        ...partial,
      };
      await storage.setItem(STORAGE_KEYS.SETTINGS, next);
      return next;
    });
  },
};
