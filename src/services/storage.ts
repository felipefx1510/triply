import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  USERS: '@triply:users',
  SESSION: '@triply:session',
  TRIPS: '@triply:trips',
  TRIPS_SEEDED: '@triply:trips_seeded',
  SETTINGS: '@triply:settings',
} as const;

let writeQueue: Promise<unknown> = Promise.resolve();

export const storage = {
  async getItem<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(key);
      if (!raw) {
        return null;
      }
      return JSON.parse(raw) as T;
    } catch (error) {
      if (__DEV__) {
        console.warn(`[Triply Storage] Falha ao ler chave ${key}:`, error);
      }
      return null;
    }
  },

  async setItem<T>(key: string, value: T): Promise<void> {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },

  async removeItem(key: string): Promise<void> {
    await AsyncStorage.removeItem(key);
  },

  async multiRemove(keys: string[]): Promise<void> {
    await AsyncStorage.multiRemove(keys);
  },

  runExclusive<T>(task: () => Promise<T>): Promise<T> {
    const next = writeQueue.then(task, task);
    writeQueue = next.catch(() => undefined);
    return next;
  },
};
