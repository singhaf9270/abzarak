import type { CategoryId, UserPreferences } from '../types/tool';
import { StorageEngine } from '../storage/storageEngine';
import { ThemeEngine } from '../theme/themeEngine';
import { ToolRegistry } from '../registry/registry';
import { PWAEngine } from '../pwa/pwaEngine';

export type Route =
  | { view: 'dashboard'; category: CategoryId | 'all' }
  | { view: 'tool'; toolId: string };

export class CoreEngine {
  public readonly storage = new StorageEngine();
  public readonly theme = new ThemeEngine(this.storage);
  public readonly registry = new ToolRegistry();
  public readonly pwa = new PWAEngine();

  private prefs: UserPreferences = { theme: 'system', favorites: [], recent: [], sortBy: 'popular' };
  private routeListeners = new Set<(route: Route) => void>();
  private prefListeners = new Set<(prefs: UserPreferences) => void>();

  async init(): Promise<void> {
    await this.theme.init();
    this.prefs = await this.storage.getPrefs();
    window.addEventListener('hashchange', () => this.emitRoute());
  }

  getPrefs(): UserPreferences {
    return { ...this.prefs, favorites: [...this.prefs.favorites], recent: [...this.prefs.recent] };
  }

  onRouteChange(fn: (route: Route) => void): () => void {
    this.routeListeners.add(fn);
    return () => this.routeListeners.delete(fn);
  }

  onPrefsChange(fn: (prefs: UserPreferences) => void): () => void {
    this.prefListeners.add(fn);
    return () => this.prefListeners.delete(fn);
  }

  getCurrentRoute(): Route {
    const hash = window.location.hash.replace(/^#\/?/, '').trim();
    if (hash.startsWith('tool/')) {
      const toolId = decodeURIComponent(hash.slice('tool/'.length)).split('?')[0];
      if (toolId) return { view: 'tool', toolId };
    }
    if (hash.startsWith('category/')) {
      const cat = hash.slice('category/'.length) as CategoryId;
      return { view: 'dashboard', category: cat };
    }
    return { view: 'dashboard', category: 'all' };
  }

  navigateHome(category: CategoryId | 'all' = 'all'): void {
    const target = category === 'all' ? '#/' : `#/category/${category}`;
    if (window.location.hash === target) this.emitRoute();
    else window.location.hash = target;
  }

  navigateToTool(toolId: string): void {
    const target = `#/tool/${encodeURIComponent(toolId)}`;
    this.recordRecent(toolId);
    if (window.location.hash === target) this.emitRoute();
    else window.location.hash = target;
  }

  isFavorite(toolId: string): boolean { return this.prefs.favorites.includes(toolId); }

  async toggleFavorite(toolId: string): Promise<boolean> {
    const exists = this.prefs.favorites.includes(toolId);
    this.prefs.favorites = exists
      ? this.prefs.favorites.filter((id) => id !== toolId)
      : [toolId, ...this.prefs.favorites].slice(0, 60);
    await this.storage.savePrefs(this.prefs);
    this.emitPrefs();
    return !exists;
  }

  async recordRecent(toolId: string): Promise<void> {
    if (!this.registry.getById(toolId)) return;
    this.prefs.recent = [toolId, ...this.prefs.recent.filter((id) => id !== toolId)].slice(0, 12);
    await this.storage.savePrefs(this.prefs);
    this.emitPrefs();
  }

  async setSortBy(sortBy: UserPreferences['sortBy']): Promise<void> {
    this.prefs.sortBy = sortBy;
    await this.storage.savePrefs(this.prefs);
    this.emitPrefs();
  }

  async clearRecentHistory(): Promise<void> {
    this.prefs.recent = [];
    await this.storage.savePrefs(this.prefs);
    this.emitPrefs();
  }

  async clearAllLocalData(): Promise<void> {
    await this.storage.clearAll();
    this.prefs = { theme: this.theme.getMode(), favorites: [], recent: [], sortBy: 'popular' };
    await this.storage.savePrefs(this.prefs);
    this.emitPrefs();
  }

  private emitRoute(): void {
    const r = this.getCurrentRoute();
    this.routeListeners.forEach((fn) => fn(r));
  }

  private emitPrefs(): void {
    const snap = this.getPrefs();
    this.prefListeners.forEach((fn) => fn(snap));
  }
}
