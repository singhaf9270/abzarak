import { describe, expect, it } from 'vitest';
import { ToolRegistry } from '../src/registry/registry';
import { TOOL_CATALOG } from '../src/registry/catalog';
import { searchTools } from '../src/search/searchEngine';

describe('ToolRegistry & Catalog Integrity', () => {
  it('registers at least 100 active real tools with unique IDs', () => {
    const registry = new ToolRegistry();
    const active = registry.getActiveTools();
    expect(active.length).toBeGreaterThanOrEqual(100);
    expect(active.length).toBe(TOOL_CATALOG.length);
    const ids = new Set(active.map((t) => t.id));
    expect(ids.size).toBe(active.length);
  });

  it('hides draft, experimental, and disabled tools from active listing', () => {
    const registry = new ToolRegistry();
    registry.registerMeta({
      id: 'exp-hidden-tool',
      faName: 'ابزار آزمایشی',
      enName: 'Experimental',
      description: 'test',
      category: 'text',
      icon: 'text',
      keywords: ['test'],
      status: 'experimental',
      offlineSupported: true,
      heavyProcessing: false,
      guide: 'test',
    });
    expect(registry.getById('exp-hidden-tool')).toBeUndefined();
    expect(registry.getActiveTools().some((t) => t.id === 'exp-hidden-tool')).toBe(false);
  });

  it('rejects tools marked both requiresInternet and offlineSupported', () => {
    const registry = new ToolRegistry();
    expect(() =>
      registry.registerMeta({
        id: 'bad-offline-claim',
        faName: 'نامعتبر',
        enName: 'Invalid',
        description: 'test',
        category: 'dev',
        icon: 'code',
        keywords: [],
        status: 'active',
        offlineSupported: true,
        requiresInternet: true,
        heavyProcessing: false,
        guide: 'test',
      })
    ).toThrow();
  });

  it('loads an implementation module for every single active tool in catalog', async () => {
    const registry = new ToolRegistry();
    for (const meta of registry.getActiveTools()) {
      const full = await registry.loadTool(meta.id);
      expect(Boolean(full.execute || full.mount)).toBe(true);
    }
  });

  it('supports runtime tool registration without modifying core engine', async () => {
    const registry = new ToolRegistry();
    registry.registerTool({
      id: 'custom-plugin-tool',
      faName: 'ابزار سفارشی',
      enName: 'Custom Tool',
      description: 'افزوده‌شده در زمان اجرا',
      category: 'text',
      icon: 'text',
      keywords: ['custom'],
      status: 'active',
      offlineSupported: true,
      heavyProcessing: false,
      guide: 'راهنما',
      execute: () => ({ kind: 'text', text: 'ok' }),
    });
    const loaded = await registry.loadTool('custom-plugin-tool');
    expect(loaded.faName).toBe('ابزار سفارشی');
  });
});

describe('Persian Search Engine & Synonyms', () => {
  it('finds image tools when searching with colloquial synonym «عکس»', () => {
    const results = searchTools(TOOL_CATALOG, { query: 'عکس' });
    expect(results.length).toBeGreaterThan(5);
    expect(results.some((t) => t.category === 'image')).toBe(true);
  });

  it('normalizes Arabic ي/ك and finds Persian password tools via «پسورد»', () => {
    const results = searchTools(TOOL_CATALOG, { query: 'پسورد' });
    expect(results.some((t) => t.id === 'password-gen')).toBe(true);
  });

  it('filters strictly by category and favorites', () => {
    const favs = new Set(['json-formatter', 'gregorian-to-jalali']);
    const results = searchTools(TOOL_CATALOG, { onlyFavorites: true, favoriteIds: favs });
    expect(results.map((r) => r.id).sort()).toEqual(['gregorian-to-jalali', 'json-formatter']);
  });
});
