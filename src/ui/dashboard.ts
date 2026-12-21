import type { CategoryId, ToolMeta } from '../types/tool';
import type { CoreEngine } from '../core/engine';
import { APP_INFO, CATEGORIES, CATEGORY_MAP, toPersianDigits } from '../i18n/fa';
import { searchTools } from '../search/searchEngine';
import { createIconEl } from './icons';

export interface DashboardOptions {
  engine: CoreEngine;
  initialCategory: CategoryId | 'all';
  onToast: (msg: string, isError?: boolean) => void;
}

export function renderDashboard(container: HTMLElement, opts: DashboardOptions): () => void {
  const { engine, onToast } = opts;
  let activeCategory: CategoryId | 'all' = opts.initialCategory;
  let query = '';
  let onlyFavorites = false;

  const root = document.createElement('div');
  container.replaceChildren(root);

  // Hero & Live Search
  const hero = document.createElement('section');
  hero.className = 'hero-panel';

  const heroTop = document.createElement('div');
  heroTop.className = 'hero-top';
  const titleWrap = document.createElement('div');
  const h1 = document.createElement('h1');
  h1.className = 'hero-title';
  h1.textContent = `${APP_INFO.faName} — جعبه‌ابزار جامع فارسی`;
  const tag = document.createElement('p');
  tag.className = 'hero-tagline';
  tag.textContent = `${APP_INFO.tagline} • بدون نیاز به ثبت‌نام • پردازش محلی در مرورگر`;
  titleWrap.append(h1, tag);

  const countBadge = document.createElement('div');
  countBadge.className = 'active-count-badge';
  countBadge.textContent = `${toPersianDigits(engine.registry.getActiveCount())} ابزار فعال و آماده`;
  heroTop.append(titleWrap, countBadge);

  const searchWrap = document.createElement('div');
  searchWrap.className = 'search-box-wrap';
  const sIcon = createIconEl('search', 'icon search-icon');
  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'search-input';
  searchInput.placeholder = 'جست‌وجوی زنده میان ابزارها (مثال: عکس، شمسی، JSON، پسورد، PDF، دنگ)...';
  searchInput.setAttribute('aria-label', 'جست‌وجوی ابزارها');
  const kbd = document.createElement('span');
  kbd.className = 'kbd-hint';
  kbd.textContent = '/';
  searchWrap.append(sIcon, searchInput, kbd);

  hero.append(heroTop, searchWrap);

  // Toolbar: Categories + Sort + Favorites toggle
  const toolbar = document.createElement('div');
  toolbar.className = 'toolbar-row';

  const catBar = document.createElement('div');
  catBar.className = 'category-pills';
  catBar.setAttribute('role', 'tablist');

  const controls = document.createElement('div');
  controls.className = 'toolbar-controls';

  const favFilterBtn = document.createElement('button');
  favFilterBtn.type = 'button';
  favFilterBtn.className = 'btn btn-secondary btn-sm';
  favFilterBtn.append(createIconEl('star', 'icon'), document.createTextNode('نشان‌شده‌ها'));

  const sortSelect = document.createElement('select');
  sortSelect.className = 'input-control';
  sortSelect.style.width = 'auto';
  sortSelect.style.padding = '6px 10px';
  sortSelect.setAttribute('aria-label', 'مرتب‌سازی ابزارها');
  sortSelect.append(
    new Option('مرتب‌سازی: محبوب‌ترین', 'popular'),
    new Option('مرتب‌سازی: الفبایی', 'alpha'),
    new Option('مرتب‌سازی: دسته‌بندی', 'category')
  );
  sortSelect.value = engine.getPrefs().sortBy;

  controls.append(favFilterBtn, sortSelect);
  toolbar.append(catBar, controls);

  const dynamicArea = document.createElement('div');
  root.append(hero, toolbar, dynamicArea);

  const createToolCard = (tool: ToolMeta): HTMLElement => {
    const card = document.createElement('article');
    card.className = 'tool-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${tool.faName} — ${tool.description}`);

    const top = document.createElement('div');
    top.className = 'tool-card-top';

    const iconBox = document.createElement('div');
    iconBox.className = 'tool-icon-box';
    const cat = CATEGORY_MAP[tool.category];
    if (cat) {
      iconBox.style.color = cat.accent;
      iconBox.style.background = `${cat.accent}1A`;
    }
    iconBox.appendChild(createIconEl(tool.icon, 'icon'));

    const isFav = engine.isFavorite(tool.id);
    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = `fav-btn ${isFav ? 'is-fav' : ''}`;
    favBtn.title = isFav ? 'حذف از نشان‌شده‌ها' : 'افزودن به نشان‌شده‌ها';
    favBtn.setAttribute('aria-label', favBtn.title);
    favBtn.appendChild(createIconEl(isFav ? 'starFilled' : 'star', 'icon'));
    favBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const added = await engine.toggleFavorite(tool.id);
      onToast(added ? `«${tool.faName}» نشان شد.` : `«${tool.faName}» از نشان‌شده‌ها حذف شد.`);
    });

    top.append(iconBox, favBtn);

    const titleEl = document.createElement('h3');
    titleEl.className = 'tool-card-title';
    titleEl.textContent = tool.faName;

    const enEl = document.createElement('div');
    enEl.className = 'tool-card-en';
    enEl.textContent = tool.enName;

    const descEl = document.createElement('p');
    descEl.className = 'tool-card-desc';
    descEl.textContent = tool.description;

    const meta = document.createElement('div');
    meta.className = 'tool-card-meta';
    const catBadge = document.createElement('span');
    catBadge.className = 'badge-cat';
    catBadge.textContent = cat?.faName ?? tool.category;
    meta.appendChild(catBadge);

    if (tool.offlineSupported && !tool.requiresInternet) {
      const off = document.createElement('span');
      off.className = 'badge-offline';
      off.textContent = 'آفلاین ✓';
      meta.appendChild(off);
    }

    card.append(top, titleEl, enEl, descEl, meta);
    const open = () => engine.navigateToTool(tool.id);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
    return card;
  };

  const renderSection = (title: string, tools: ToolMeta[], extraAction?: HTMLElement): HTMLElement => {
    const sec = document.createElement('section');
    sec.className = 'section-block';
    const head = document.createElement('div');
    head.className = 'section-head';
    const h2 = document.createElement('h2');
    h2.className = 'section-title';
    h2.textContent = title;
    const cnt = document.createElement('span');
    cnt.className = 'section-count';
    cnt.textContent = `(${toPersianDigits(tools.length)})`;
    h2.appendChild(cnt);
    head.appendChild(h2);
    if (extraAction) head.appendChild(extraAction);

    const grid = document.createElement('div');
    grid.className = 'tools-grid';
    tools.forEach((t) => grid.appendChild(createToolCard(t)));
    sec.append(head, grid);
    return sec;
  };

  const renderCategories = () => {
    catBar.replaceChildren();
    const allPill = document.createElement('button');
    allPill.type = 'button';
    allPill.className = `cat-pill ${activeCategory === 'all' && !onlyFavorites ? 'is-active' : ''}`;
    allPill.textContent = `همه (${toPersianDigits(engine.registry.getActiveCount())})`;
    allPill.onclick = () => { activeCategory = 'all'; onlyFavorites = false; renderAll(); };
    catBar.appendChild(allPill);

    for (const c of CATEGORIES) {
      const count = engine.registry.getByCategory(c.id).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cat-pill ${activeCategory === c.id && !onlyFavorites ? 'is-active' : ''}`;
      btn.append(createIconEl(c.icon, 'icon'), document.createTextNode(`${c.faName} (${toPersianDigits(count)})`));
      btn.onclick = () => { activeCategory = c.id; onlyFavorites = false; renderAll(); };
      catBar.appendChild(btn);
    }
  };

  const renderAll = () => {
    const prefs = engine.getPrefs();
    favFilterBtn.className = `btn btn-sm ${onlyFavorites ? 'btn-primary' : 'btn-secondary'}`;
    renderCategories();
    dynamicArea.replaceChildren();

    const isFiltered = Boolean(query.trim()) || activeCategory !== 'all' || onlyFavorites;

    if (!isFiltered) {
      // Recent tools
      const recentTools = prefs.recent.map((id) => engine.registry.getById(id)).filter((x): x is ToolMeta => Boolean(x));
      if (recentTools.length) {
        const clr = document.createElement('button');
        clr.type = 'button';
        clr.className = 'btn btn-ghost btn-sm';
        clr.append(createIconEl('trash', 'icon'), document.createTextNode('پاک‌سازی تاریخچه'));
        clr.onclick = async () => { await engine.clearRecentHistory(); onToast('تاریخچه ابزارهای اخیر پاک شد.'); };
        dynamicArea.appendChild(renderSection('ابزارهای اخیر شما', recentTools.slice(0, 6), clr));
      }

      // Favorites preview
      const favTools = prefs.favorites.map((id) => engine.registry.getById(id)).filter((x): x is ToolMeta => Boolean(x));
      if (favTools.length) {
        dynamicArea.appendChild(renderSection('ابزارهای نشان‌شده', favTools.slice(0, 6)));
      }

      // Popular & Recommended
      dynamicArea.appendChild(renderSection('ابزارهای محبوب', engine.registry.getPopular(8)));
      dynamicArea.appendChild(renderSection('پیشنهاد ابزارک', engine.registry.getRecommended(6)));
    }

    const filtered = searchTools(engine.registry.getActiveTools(), {
      query,
      category: activeCategory,
      sortBy: prefs.sortBy,
      onlyFavorites,
      favoriteIds: new Set(prefs.favorites),
    });

    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'panel-card';
      empty.style.textAlign = 'center';
      empty.textContent = onlyFavorites
        ? 'هنوز ابزاری را نشان نکرده‌اید. روی ستاره کارت هر ابزار کلیک کنید.'
        : 'هیچ ابزاری مطابق جست‌وجوی شما یافت نشد. کلیدواژه ساده‌تری امتحان کنید.';
      dynamicArea.appendChild(empty);
      return;
    }

    const heading = query.trim()
      ? `نتایج جست‌وجو برای «${query.trim()}»`
      : onlyFavorites
      ? 'تمام ابزارهای نشان‌شده'
      : activeCategory !== 'all'
      ? CATEGORY_MAP[activeCategory]?.faName ?? 'ابزارها'
      : 'فهرست کامل ابزارهای فعال';

    dynamicArea.appendChild(renderSection(heading, filtered));
  };

  searchInput.addEventListener('input', () => { query = searchInput.value; renderAll(); });
  favFilterBtn.addEventListener('click', () => { onlyFavorites = !onlyFavorites; renderAll(); });
  sortSelect.addEventListener('change', () => { engine.setSortBy(sortSelect.value as 'popular' | 'alpha' | 'category'); });

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
      e.preventDefault();
      searchInput.focus();
    } else if (e.key === 'Escape' && query) {
      query = '';
      searchInput.value = '';
      renderAll();
    }
  };
  window.addEventListener('keydown', onKeyDown);

  const unsubPrefs = engine.onPrefsChange(() => renderAll());
  renderAll();

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    unsubPrefs();
  };
}
