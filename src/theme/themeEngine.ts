import type { ThemeMode } from '../types/tool';
import type { StorageEngine } from '../storage/storageEngine';

export class ThemeEngine {
  private mode: ThemeMode = 'system';
  private mediaQuery: MediaQueryList | null = null;
  private listeners = new Set<(mode: ThemeMode, resolved: 'light' | 'dark') => void>();

  constructor(private readonly storage: StorageEngine) {}

  async init(): Promise<void> {
    const prefs = await this.storage.getPrefs();
    this.mode = prefs.theme;
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      this.mediaQuery.addEventListener?.('change', () => {
        if (this.mode === 'system') this.apply();
      });
    }
    this.apply();
  }

  getMode(): ThemeMode { return this.mode; }

  getResolvedTheme(): 'light' | 'dark' {
    if (this.mode === 'light' || this.mode === 'dark') return this.mode;
    return this.mediaQuery?.matches ? 'dark' : 'light';
  }

  async setMode(mode: ThemeMode): Promise<void> {
    this.mode = mode;
    this.apply();
    const prefs = await this.storage.getPrefs();
    prefs.theme = mode;
    await this.storage.savePrefs(prefs);
  }

  async cycle(): Promise<ThemeMode> {
    const order: ThemeMode[] = ['light', 'dark', 'system'];
    const next = order[(order.indexOf(this.mode) + 1) % order.length];
    await this.setMode(next);
    return next;
  }

  onChange(fn: (mode: ThemeMode, resolved: 'light' | 'dark') => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private apply(): void {
    const resolved = this.getResolvedTheme();
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-theme-mode', this.mode);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', resolved === 'dark' ? '#0D1220' : '#6D5DFC');
    this.listeners.forEach((fn) => fn(this.mode, resolved));
  }
}
