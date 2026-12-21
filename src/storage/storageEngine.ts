import type { StorageAdapter, UserPreferences } from '../types/tool';
import { safeLogError } from '../errors/errorHandler';

const DB_NAME = 'AbzarakDB';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const LS_PREFIX = 'abzarak:';

export const DEFAULT_PREFS: UserPreferences = {
  theme: 'system',
  favorites: [],
  recent: [],
  sortBy: 'popular',
};

export class StorageEngine implements StorageAdapter {
  private dbPromise: Promise<IDBDatabase | null> | null = null;

  private openDb(): Promise<IDBDatabase | null> {
    if (this.dbPromise) return this.dbPromise;
    if (typeof indexedDB === 'undefined') {
      this.dbPromise = Promise.resolve(null);
      return this.dbPromise;
    }
    this.dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (err) {
        safeLogError('storage.openDb', err);
        resolve(null);
      }
    });
    return this.dbPromise;
  }

  async get<T>(key: string, fallback: T): Promise<T> {
    const db = await this.openDb();
    if (db) {
      try {
        const val = await new Promise<T | undefined>((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).get(key);
          req.onsuccess = () => resolve(req.result as T | undefined);
          req.onerror = () => reject(req.error);
        });
        if (val !== undefined) return val;
      } catch (err) {
        safeLogError('storage.get', err);
      }
    }
    try {
      const raw = localStorage.getItem(LS_PREFIX + key);
      if (raw !== null) return JSON.parse(raw) as T;
    } catch (err) {
      safeLogError('storage.ls.get', err);
    }
    return fallback;
  }

  async set<T>(key: string, value: T): Promise<void> {
    try { localStorage.setItem(LS_PREFIX + key, JSON.stringify(value)); } catch { /* noop */ }
    const db = await this.openDb();
    if (db) {
      try {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(value, key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch (err) {
        safeLogError('storage.set', err);
      }
    }
  }

  async remove(key: string): Promise<void> {
    try { localStorage.removeItem(LS_PREFIX + key); } catch { /* noop */ }
    const db = await this.openDb();
    if (db) {
      try {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).delete(key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch (err) {
        safeLogError('storage.remove', err);
      }
    }
  }

  async clearAll(): Promise<void> {
    try {
      const toDelete: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(LS_PREFIX)) toDelete.push(k);
      }
      toDelete.forEach((k) => localStorage.removeItem(k));
    } catch { /* noop */ }
    const db = await this.openDb();
    if (db) {
      try {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch (err) {
        safeLogError('storage.clearAll', err);
      }
    }
  }

  async getPrefs(): Promise<UserPreferences> {
    const saved = await this.get<Partial<UserPreferences>>('prefs', {});
    return {
      theme: saved.theme ?? DEFAULT_PREFS.theme,
      favorites: Array.isArray(saved.favorites) ? saved.favorites : [],
      recent: Array.isArray(saved.recent) ? saved.recent : [],
      sortBy: saved.sortBy ?? DEFAULT_PREFS.sortBy,
    };
  }

  async savePrefs(prefs: UserPreferences): Promise<void> {
    await this.set('prefs', prefs);
  }
}
