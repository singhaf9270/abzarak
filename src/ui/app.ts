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

  const creatorSupport = renderCreatorSupport();

  mountRoot.replaceChildren(updateSlot, header, main, creatorSupport, footer, toastContainer);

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


/**
 * Creator channels and optional financial support links.
 * Kept outside the routed main view so it remains available on every page.
 */
function renderCreatorSupport(): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'creator-support-wrap';

  const section = document.createElement('section');
  section.className = 'creator-support';
  section.dir = 'rtl';
  section.setAttribute('aria-label', 'ارتباط با ما و حمایت از ابزارک');

  const heading = document.createElement('h2');
  heading.className = 'creator-support-heading';
  heading.textContent = 'همراه ما باشید';

  const intro = document.createElement('p');
  intro.className = 'creator-support-intro';
  intro.textContent = 'برای آشنایی با ابزارهای تازه، آموزش‌ها و خبرهای پروژه، ما را در شبکه‌های اجتماعی دنبال کنید.';

  const channels = document.createElement('div');
  channels.className = 'creator-channel-grid';

  const channelData = [
    { type: 'bale', name: 'بله', url: 'https://ble.ir/obsidiantut', label: 'عضویت در کانال بله' },
    { type: 'telegram', name: 'تلگرام', url: 'https://t.me/obsidiantut', label: 'عضویت در کانال تلگرام' },
    { type: 'youtube', name: 'یوتیوب', url: 'https://youtube.com/@obsidiantut', label: 'مشاهده کانال یوتیوب' },
  ] as const;

  for (const channel of channelData) {
    const card = document.createElement('a');
    card.className = 'creator-channel-card';
    card.href = channel.url;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    card.setAttribute('aria-label', channel.label);

    const icon = document.createElement('span');
    icon.className = `creator-channel-icon is-${channel.type}`;
    appendCreatorIcon(icon, channel.type);

    const name = document.createElement('span');
    name.className = 'creator-channel-name';
    name.textContent = channel.name;

    const handle = document.createElement('span');
    handle.className = 'creator-channel-handle';
    handle.dir = 'ltr';
    handle.textContent = '@obsidiantut';

    const join = document.createElement('span');
    join.className = 'creator-channel-join';
    join.textContent = channel.type === 'youtube' ? 'مشاهده کانال ↗' : 'عضویت در کانال ↗';

    card.append(icon, name, handle, join);
    channels.appendChild(card);
  }

  const donation = document.createElement('div');
  donation.className = 'creator-donation';

  const heart = document.createElement('span');
  heart.className = 'creator-donation-icon';
  appendCreatorIcon(heart, 'heart');

  const copy = document.createElement('div');
  copy.className = 'creator-donation-copy';

  const donationTitle = document.createElement('h3');
  donationTitle.className = 'creator-donation-title';
  donationTitle.textContent = 'از ادامهٔ توسعهٔ ابزارک حمایت کنید';

  const donationText = document.createElement('p');
  donationText.className = 'creator-donation-text';
  donationText.textContent = 'اگر این ابزارک برایتان مفید بوده، می‌توانید از ادامهٔ توسعهٔ آن حمایت کنید.';
  copy.append(donationTitle, donationText);

  const donateLink = document.createElement('a');
  donateLink.className = 'creator-donation-button';
  donateLink.href = 'https://reymit.ir/singhaf9270';
  donateLink.target = '_blank';
  donateLink.rel = 'noopener noreferrer';
  donateLink.setAttribute('aria-label', 'حمایت مالی از سازنده در ریمیت');
  donateLink.textContent = 'حمایت مالی ↗';

  donation.append(heart, copy, donateLink);
  section.append(heading, intro, channels, donation);
  wrapper.appendChild(section);
  return wrapper;
}

function appendCreatorIcon(parent: HTMLElement, type: 'bale' | 'telegram' | 'youtube' | 'heart'): void {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', type === 'bale' ? '0 0 64 64' : '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  const shape = (tag: string, attrs: Record<string, string>) => {
    const node = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    svg.appendChild(node);
  };

  if (type === 'bale') {
    shape('circle', { cx: '32', cy: '32', r: '30', fill: '#22A06B' });
    shape('path', { d: 'M20 33 L28 41 L46 23', fill: 'none', stroke: '#fff', 'stroke-width': '6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  } else if (type === 'telegram') {
    shape('path', { fill: '#229ED9', d: 'M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z' });
  } else if (type === 'youtube') {
    shape('path', { fill: '#FF0000', d: 'M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8z' });
    shape('path', { fill: '#fff', d: 'M9.6 8.4v7.2l6.2-3.6z' });
  } else {
    shape('path', { d: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linejoin': 'round' });
  }
  parent.appendChild(svg);
}
