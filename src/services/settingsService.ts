import { AppSettings } from '@/types';

import { storage, STORAGE_KEYS } from './storage';

const DEFAULT_SETTINGS: AppSettings = {
  remindersEnabled: true,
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
