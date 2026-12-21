import { CoreEngine, type Route } from '../core/engine';
import { APP_INFO, toPersianDigits } from '../i18n/fa';
import { toSafeUserMessage } from '../errors/errorHandler';
import { createIconEl } from './icons';
import { renderDashboard } from './dashboard';
import { renderToolPage } from './toolView';

export async function mountAbzarakApp(mountRoot: HTMLElement): Promise<CoreEngine> {
  const engine = new CoreEngine();
  await engine.init();

  const updateSlot = document.createElement('div');

  // Sticky Header
  const header = document.createElement('header');
  header.className = 'app-header';
  const headerInner = document.createElement('div');
  headerInner.className = 'header-inner';

  const brandBtn = document.createElement('button');
  brandBtn.type = 'button';
  brandBtn.className = 'brand-btn';
  brandBtn.onclick = () => engine.navigateHome();
  const logoEl = createIconEl('logo', 'icon brand-logo');
  const brandTxt = document.createElement('span');
  const bt = document.createElement('span'); bt.className = 'brand-title'; bt.textContent = APP_INFO.faName;
  const bs = document.createElement('span'); bs.className = 'brand-sub'; bs.textContent = `${APP_INFO.enName} • نسخه ${toPersianDigits(APP_INFO.version)}`;
  brandTxt.append(bt, bs);
  brandBtn.append(logoEl, brandTxt);

  const actions = document.createElement('div');
  actions.className = 'header-actions';

  const netPill = document.createElement('span');
  netPill.className = 'status-pill';
  const netDot = document.createElement('span'); netDot.className = 'status-dot';
  const netLabel = document.createElement('span');
  netPill.append(netDot, netLabel);

  const installBtn = document.createElement('button');
  installBtn.type = 'button';
  installBtn.className = 'btn btn-primary btn-sm';
  installBtn.hidden = true;
  installBtn.append(createIconEl('download', 'icon'), document.createTextNode('نصب برنامه'));
  installBtn.onclick = async () => {
    const res = await engine.pwa.promptInstall();
    if (res === 'accepted') showToast('ابزارک با موفقیت نصب شد ✓');
  };

  const themeBtn = document.createElement('button');
  themeBtn.type = 'button';
  themeBtn.className = 'btn btn-secondary btn-sm';
  const syncThemeBtn = () => {
    const mode = engine.theme.getMode();
    const icon = mode === 'light' ? 'sun' : mode === 'dark' ? 'moon' : 'monitor';
    const label = mode === 'light' ? 'روشن' : mode === 'dark' ? 'تاریک' : 'سیستم';
    themeBtn.replaceChildren(createIconEl(icon, 'icon'), document.createTextNode(label));
    themeBtn.title = 'تغییر پوسته (روشن / تاریک / سیستم)';
  };
  syncThemeBtn();
  engine.theme.onChange(syncThemeBtn);
  themeBtn.onclick = async () => {
    const next = await engine.theme.cycle();
    showToast(`پوسته به حالت «${next === 'light' ? 'روشن' : next === 'dark' ? 'تاریک' : 'پیروی از سیستم'}» تغییر کرد.`);
  };

  const clearDataBtn = document.createElement('button');
  clearDataBtn.type = 'button';
  clearDataBtn.className = 'btn btn-ghost btn-sm';
  clearDataBtn.title = 'پاک‌سازی داده‌های محلی (تاریخچه، علاقه‌مندی‌ها و یادداشت‌ها)';
  clearDataBtn.append(createIconEl('trash', 'icon'));
  clearDataBtn.onclick = async () => {
    if (!window.confirm('همه داده‌های محلی ابزارک (تاریخچه، نشان‌شده‌ها و داده‌های ابزارهای مطالعه) پاک شوند؟')) return;
    await engine.clearAllLocalData();
    await engine.pwa.clearCaches();
    showToast('تمام داده‌های محلی و کش برنامه پاک‌سازی شدند.');
  };

  actions.append(netPill, installBtn, themeBtn, clearDataBtn);
  headerInner.append(brandBtn, actions);
  header.appendChild(headerInner);

  const main = document.createElement('main');
  main.className = 'app-main';

  const footer = document.createElement('footer');
  footer.className = 'app-footer';
  footer.textContent = `${APP_INFO.faName} (${APP_INFO.enName}) • ${toPersianDigits(engine.registry.getActiveCount())} ابزار کاملاً آفلاین و متن‌باز • پردازش صددرصد محلی روی دستگاه شما بدون ارسال فایل‌ها به سرور`;

  const toastContainer = document.createElement('div');
  toastContainer.className = 'toast-container';
  toastContainer.setAttribute('aria-live', 'polite');

  mountRoot.replaceChildren(updateSlot, header, main, footer, toastContainer);

  const showToast = (msg: string, isError = false) => {
    const t = document.createElement('div');
    t.className = `toast ${isError ? 'is-error' : ''}`;
    t.textContent = msg;
    toastContainer.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  };

  // PWA Hooks
  engine.pwa.init({
    onInstallAvailable: (avail) => { installBtn.hidden = !avail; },
    onNetworkChange: (online) => {
      netPill.className = `status-pill ${online ? '' : 'is-offline'}`;
      netLabel.textContent = online ? 'آنلاین' : 'آفلاین';
    },
    onUpdateAvailable: (activateUpdate) => {
      const banner = document.createElement('div');
      banner.className = 'update-banner';
      const msg = document.createElement('span');
      msg.textContent = 'نسخه جدید ابزارک آماده است.';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-sm';
      btn.textContent = 'فعال‌سازی نسخه جدید';
      btn.onclick = () => activateUpdate();
      banner.append(msg, btn);
      updateSlot.replaceChildren(banner);
    },
  });

  // View Router with isolated per-tool error boundary
  let cleanupView: (() => void) | null = null;
  let routeToken = 0;

  const renderRoute = async (route: Route) => {
    const myToken = ++routeToken;
    if (cleanupView) { cleanupView(); cleanupView = null; }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    if (route.view === 'dashboard') {
      document.title = `${APP_INFO.faName} | ${APP_INFO.tagline}`;
      cleanupView = renderDashboard(main, { engine, initialCategory: route.category, onToast: showToast });
      return;
    }

    main.replaceChildren();
    const loading = document.createElement('div');
    loading.className = 'panel-card';
    loading.textContent = 'در حال بارگذاری ماژول ابزار...';
    main.appendChild(loading);

    try {
      const fullTool = await engine.registry.loadTool(route.toolId);
      if (myToken !== routeToken) return;
      document.title = `${fullTool.faName} | ${APP_INFO.faName}`;
      cleanupView = renderToolPage(main, fullTool, engine, showToast);
    } catch (err) {
      if (myToken !== routeToken) return;
      const errCard = document.createElement('div');
      errCard.className = 'panel-card';
      const msg = document.createElement('div');
      msg.className = 'error-box';
      msg.textContent = toSafeUserMessage(err);
      const back = document.createElement('button');
      back.className = 'btn btn-primary';
      back.style.marginTop = '14px';
      back.textContent = 'بازگشت به صفحه اصلی';
      back.onclick = () => engine.navigateHome();
      errCard.append(msg, back);
      main.replaceChildren(errCard);
    }
  };

  engine.onRouteChange(renderRoute);
  await renderRoute(engine.getCurrentRoute());

  return engine;
}
