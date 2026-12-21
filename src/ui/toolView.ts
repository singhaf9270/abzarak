import type { FullTool, ToolField, ToolResult } from '../types/tool';
import type { CoreEngine } from '../core/engine';
import { CATEGORY_MAP, toPersianDigits } from '../i18n/fa';
import { ObjectURLManager, triggerSafeDownload } from '../files/fileEngine';
import { safeLogError, toSafeUserMessage } from '../errors/errorHandler';
import { createIconEl } from './icons';

export function renderToolPage(
  container: HTMLElement,
  tool: FullTool,
  engine: CoreEngine,
  onToast: (msg: string, isError?: boolean) => void
): () => void {
  const urlMgr = new ObjectURLManager();
  let activeAbort: AbortController | null = null;
  let unmountWidget: (() => void) | void;

  const page = document.createElement('div');
  page.className = 'tool-page';
  container.replaceChildren(page);

  // Header Card
  const header = document.createElement('section');
  header.className = 'tool-page-header';

  const breadcrumb = document.createElement('div');
  breadcrumb.className = 'tool-breadcrumb';

  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'btn btn-secondary btn-sm';
  backBtn.append(createIconEl('back', 'icon'), document.createTextNode('بازگشت به داشبورد'));
  backBtn.onclick = () => engine.navigateHome();

  const headerRight = document.createElement('div');
  headerRight.className = 'action-row';
  headerRight.style.marginTop = '0';

  const cat = CATEGORY_MAP[tool.category];
  if (cat) {
    const catTag = document.createElement('span');
    catTag.className = 'badge-cat';
    catTag.textContent = cat.faName;
    headerRight.appendChild(catTag);
  }
  if (tool.offlineSupported && !tool.requiresInternet) {
    const offTag = document.createElement('span');
    offTag.className = 'badge-offline';
    offTag.textContent = 'آفلاین و محلی ✓';
    headerRight.appendChild(offTag);
  }

  const favBtn = document.createElement('button');
  favBtn.type = 'button';
  const syncFavBtn = () => {
    const f = engine.isFavorite(tool.id);
    favBtn.className = `btn btn-sm ${f ? 'btn-primary' : 'btn-secondary'}`;
    favBtn.replaceChildren(createIconEl(f ? 'starFilled' : 'star', 'icon'), document.createTextNode(f ? 'نشان‌شده' : 'نشان‌کردن'));
  };
  syncFavBtn();
  favBtn.onclick = async () => {
    const added = await engine.toggleFavorite(tool.id);
    syncFavBtn();
    onToast(added ? 'به ابزارهای نشان‌شده اضافه شد.' : 'از نشان‌شده‌ها حذف شد.');
  };
  headerRight.appendChild(favBtn);

  breadcrumb.append(backBtn, headerRight);

  const titleRow = document.createElement('div');
  titleRow.className = 'tool-title-row';
  const iconBox = document.createElement('div');
  iconBox.className = 'tool-icon-box';
  if (cat) { iconBox.style.color = cat.accent; iconBox.style.background = `${cat.accent}1A`; }
  iconBox.appendChild(createIconEl(tool.icon, 'icon'));
  const h1 = document.createElement('h1');
  h1.textContent = tool.faName;
  const en = document.createElement('span');
  en.className = 'tool-card-en';
  en.textContent = tool.enName;
  titleRow.append(iconBox, h1, en);

  const desc = document.createElement('p');
  desc.className = 'tool-desc-lead';
  desc.textContent = tool.description;

  const guideBox = document.createElement('div');
  guideBox.className = 'info-banner';
  guideBox.style.marginTop = '12px';
  guideBox.textContent = `راهنما: ${tool.guide}`;

  header.append(breadcrumb, titleRow, desc, guideBox);
  if (tool.limitations) {
    const lim = document.createElement('p');
    lim.className = 'muted-note';
    lim.style.margin = '8px 0 0';
    lim.textContent = `محدودیت و نکته فنی: ${tool.limitations}`;
    header.appendChild(lim);
  }

  const workspace = document.createElement('section');
  workspace.className = 'tool-workspace';

  // Custom mounted interactive widget OR standard form-driven execution
  if (tool.mount) {
    const card = document.createElement('div');
    card.className = 'panel-card';
    workspace.appendChild(card);
    activeAbort = new AbortController();
    unmountWidget = tool.mount(card, {
      signal: activeAbort.signal,
      onProgress: () => {},
      registerObjectUrl: (u) => urlMgr.register(u),
      storage: engine.storage,
    });
  } else {
    const inputCard = document.createElement('form');
    inputCard.className = 'panel-card form-grid';

    const fieldGetters = new Map<string, () => unknown>();
    const fieldResetters: (() => void)[] = [];

    for (const f of tool.inputs ?? []) {
      const group = buildFieldControl(f, fieldGetters, fieldResetters);
      inputCard.appendChild(group);
    }

    const actions = document.createElement('div');
    actions.className = 'action-row';

    const runBtn = document.createElement('button');
    runBtn.type = 'submit';
    runBtn.className = 'btn btn-primary';
    runBtn.textContent = tool.executeLabel ?? 'اجرا';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn btn-danger-soft';
    cancelBtn.textContent = 'لغو عملیات';
    cancelBtn.hidden = true;

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'btn btn-secondary';
    clearBtn.textContent = 'پاک‌کردن';

    actions.append(runBtn, cancelBtn, clearBtn);
    inputCard.appendChild(actions);

    const progressWrap = document.createElement('div');
    progressWrap.className = 'progress-wrap';
    progressWrap.hidden = true;
    const progressLabel = document.createElement('div');
    progressLabel.className = 'muted-note';
    const track = document.createElement('div');
    track.className = 'progress-bar-track';
    const fill = document.createElement('div');
    fill.className = 'progress-bar-fill';
    track.appendChild(fill);
    progressWrap.append(progressLabel, track);
    inputCard.appendChild(progressWrap);

    const errorHost = document.createElement('div');
    inputCard.appendChild(errorHost);

    const resultCard = document.createElement('div');
    resultCard.className = 'panel-card';
    resultCard.hidden = true;

    const executeTool = async () => {
      if (!tool.execute) return;
      errorHost.replaceChildren();
      urlMgr.revokeAll();

      const values: Record<string, unknown> = {};
      for (const [k, get] of fieldGetters.entries()) values[k] = get();

      if (tool.validate) {
        const errMsg = tool.validate(values);
        if (errMsg) {
          showError(errorHost, errMsg);
          return;
        }
      }

      activeAbort = new AbortController();
      runBtn.disabled = true;
      cancelBtn.hidden = !tool.heavyProcessing;
      progressWrap.hidden = false;
      fill.style.width = '20%';
      progressLabel.textContent = 'در حال پردازش...';

      try {
        const res = await tool.execute(values, {
          signal: activeAbort.signal,
          onProgress: (pct, msg) => {
            fill.style.width = `${Math.min(100, Math.max(5, pct))}%`;
            if (msg) progressLabel.textContent = msg;
          },
          registerObjectUrl: (u) => urlMgr.register(u),
          storage: engine.storage,
        });
        fill.style.width = '100%';
        renderResultCard(resultCard, res, onToast);
        resultCard.hidden = false;
        onToast('پردازش با موفقیت انجام شد.');
      } catch (err) {
        safeLogError(tool.id, err);
        showError(errorHost, toSafeUserMessage(err));
        onToast(toSafeUserMessage(err), true);
      } finally {
        runBtn.disabled = false;
        cancelBtn.hidden = true;
        progressWrap.hidden = true;
        activeAbort = null;
      }
    };

    inputCard.addEventListener('submit', (e) => { e.preventDefault(); executeTool(); });
    cancelBtn.onclick = () => { activeAbort?.abort(); };
    clearBtn.onclick = () => {
      fieldResetters.forEach((fn) => fn());
      errorHost.replaceChildren();
      resultCard.hidden = true;
      resultCard.replaceChildren();
      urlMgr.revokeAll();
    };

    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        executeTool();
      }
    };
    window.addEventListener('keydown', onKey);
    const prevUnmount = unmountWidget;
    unmountWidget = () => {
      window.removeEventListener('keydown', onKey);
      if (typeof prevUnmount === 'function') prevUnmount();
    };

    workspace.append(inputCard, resultCard);
  }

  // Related Tools
  const related = engine.registry.getRelated(tool, 4);
  const relatedSec = document.createElement('section');
  relatedSec.className = 'section-block';
  if (related.length) {
    const h2 = document.createElement('h2');
    h2.className = 'section-title';
    h2.style.marginBottom = '12px';
    h2.textContent = 'ابزارهای مرتبط';
    const grid = document.createElement('div');
    grid.className = 'tools-grid';
    for (const rel of related) {
      const card = document.createElement('article');
      card.className = 'tool-card';
      card.tabIndex = 0;
      const t = document.createElement('h3'); t.className = 'tool-card-title'; t.textContent = rel.faName;
      const d = document.createElement('p'); d.className = 'tool-card-desc'; d.textContent = rel.description;
      card.append(t, d);
      card.onclick = () => engine.navigateToTool(rel.id);
      grid.appendChild(card);
    }
    relatedSec.append(h2, grid);
  }

  page.append(header, workspace, relatedSec);

  return () => {
    activeAbort?.abort();
    if (typeof unmountWidget === 'function') unmountWidget();
    urlMgr.revokeAll();
  };
}

function showError(host: HTMLElement, msg: string): void {
  const box = document.createElement('div');
  box.className = 'error-box';
  box.setAttribute('role', 'alert');
  box.textContent = msg;
  host.replaceChildren(box);
}

function buildFieldControl(
  f: ToolField,
  getters: Map<string, () => unknown>,
  resetters: (() => void)[]
): HTMLElement {
  const label = document.createElement('label');
  label.className = f.type === 'checkbox' ? 'field-group checkbox-row' : 'field-group';

  const titleSpan = document.createElement('span');
  titleSpan.textContent = f.label;

  if (f.type === 'textarea') {
    const el = document.createElement('textarea');
    el.className = 'input-control';
    el.rows = f.rows ?? 5;
    if (f.placeholder) el.placeholder = f.placeholder;
    if (f.dir) el.dir = f.dir;
    if (f.defaultValue !== undefined) el.value = String(f.defaultValue);
    getters.set(f.name, () => el.value);
    resetters.push(() => { el.value = f.defaultValue !== undefined ? String(f.defaultValue) : ''; });
    label.append(titleSpan, el);
  } else if (f.type === 'select') {
    const el = document.createElement('select');
    el.className = 'input-control';
    for (const opt of f.options ?? []) el.appendChild(new Option(opt.label, opt.value));
    if (f.defaultValue !== undefined) el.value = String(f.defaultValue);
    getters.set(f.name, () => el.value);
    resetters.push(() => { if (f.defaultValue !== undefined) el.value = String(f.defaultValue); });
    label.append(titleSpan, el);
  } else if (f.type === 'checkbox') {
    const el = document.createElement('input');
    el.type = 'checkbox';
    el.checked = Boolean(f.defaultValue);
    getters.set(f.name, () => el.checked);
    resetters.push(() => { el.checked = Boolean(f.defaultValue); });
    label.append(el, titleSpan);
  } else if (f.type === 'file' || f.type === 'files') {
    const el = document.createElement('input');
    el.type = 'file';
    el.className = 'input-control';
    if (f.accept) el.accept = f.accept;
    if (f.type === 'files') el.multiple = true;
    getters.set(f.name, () => (f.type === 'files' ? Array.from(el.files ?? []) : el.files?.[0] ?? null));
    resetters.push(() => { el.value = ''; });
    label.append(titleSpan, el);
  } else if (f.type === 'range') {
    const el = document.createElement('input');
    el.type = 'range';
    el.min = String(f.min ?? 0);
    el.max = String(f.max ?? 100);
    el.step = String(f.step ?? 1);
    el.value = String(f.defaultValue ?? f.min ?? 50);
    const syncTitle = () => { titleSpan.textContent = `${f.label}: ${toPersianDigits(el.value)}`; };
    syncTitle();
    el.addEventListener('input', syncTitle);
    getters.set(f.name, () => Number(el.value));
    resetters.push(() => { el.value = String(f.defaultValue ?? f.min ?? 50); syncTitle(); });
    label.append(titleSpan, el);
  } else {
    const el = document.createElement('input');
    el.type = f.type;
    el.className = f.type === 'color' ? 'input-control color-input' : 'input-control';
    if (f.placeholder) el.placeholder = f.placeholder;
    if (f.dir) el.dir = f.dir;
    if (f.min !== undefined) el.min = String(f.min);
    if (f.max !== undefined) el.max = String(f.max);
    if (f.step !== undefined) el.step = String(f.step);
    if (f.defaultValue !== undefined) el.value = String(f.defaultValue);
    getters.set(f.name, () => el.value);
    resetters.push(() => { el.value = f.defaultValue !== undefined ? String(f.defaultValue) : ''; });
    label.append(titleSpan, el);
  }

  if (f.helpText) {
    const help = document.createElement('small');
    help.className = 'field-help';
    help.textContent = f.helpText;
    label.appendChild(help);
  }
  return label;
}

function renderResultCard(card: HTMLElement, res: ToolResult, onToast: (m: string, e?: boolean) => void): void {
  card.replaceChildren();

  const head = document.createElement('div');
  head.className = 'result-header';
  const h2 = document.createElement('h2');
  h2.textContent = 'نتیجه پردازش';
  const headActions = document.createElement('div');
  headActions.className = 'action-row';
  headActions.style.marginTop = '0';

  const copyPayload = res.copyText ?? res.text;
  if (copyPayload) {
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-secondary btn-sm';
    copyBtn.append(createIconEl('copy', 'icon'), document.createTextNode('کپی نتیجه'));
    copyBtn.onclick = async () => {
      try {
        await navigator.clipboard.writeText(copyPayload);
        onToast('نتیجه در کلیپ‌بورد کپی شد ✓');
      } catch {
        onToast('مرورگر اجازه کپی خودکار نداد؛ متن را دستی انتخاب کنید.', true);
      }
    };
    headActions.appendChild(copyBtn);
  }

  for (const dl of res.downloads ?? []) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-primary btn-sm';
    btn.append(createIconEl('download', 'icon'), document.createTextNode(dl.label ?? `دانلود ${dl.filename}`));
    btn.onclick = () => triggerSafeDownload(dl.blob, dl.filename);
    headActions.appendChild(btn);
  }

  head.append(h2, headActions);
  card.appendChild(head);

  if (res.stats?.length) {
    const sg = document.createElement('div');
    sg.className = 'stats-grid';
    for (const s of res.stats) {
      const sc = document.createElement('div');
      sc.className = `stat-card ${s.accent ? 'is-accent' : ''}`;
      const sl = document.createElement('div'); sl.className = 'stat-label'; sl.textContent = s.label;
      const sv = document.createElement('div'); sv.className = 'stat-value'; sv.textContent = String(s.value);
      sc.append(sl, sv);
      sg.appendChild(sc);
    }
    card.appendChild(sg);
  }

  if (res.imageUrl) {
    const img = document.createElement('img');
    img.className = 'preview-image';
    img.src = res.imageUrl;
    img.alt = res.imageAlt ?? 'پیش‌نمایش نتیجه';
    card.appendChild(img);
  }

  if (res.colors?.length) {
    const pg = document.createElement('div');
    pg.className = 'palette-grid';
    for (const c of res.colors) {
      const sw = document.createElement('div');
      sw.className = 'swatch-card';
      sw.title = 'برای کپی کد HEX کلیک کنید';
      const box = document.createElement('div'); box.className = 'swatch-color'; box.style.background = c.hex;
      const info = document.createElement('div'); info.className = 'swatch-info';
      const hx = document.createElement('span'); hx.className = 'swatch-hex'; hx.textContent = c.hex;
      const lb = document.createElement('span'); lb.className = 'muted-note'; lb.textContent = c.label ? `${c.label} • ${c.rgb}` : c.rgb;
      info.append(hx, lb);
      sw.append(box, info);
      sw.onclick = () => { navigator.clipboard?.writeText(c.hex); onToast(`کد رنگ ${c.hex} کپی شد.`); };
      pg.appendChild(sw);
    }
    card.appendChild(pg);
  }

  if (res.table) {
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    const tbl = document.createElement('table');
    tbl.className = 'result-table';
    const thead = document.createElement('thead');
    const htr = document.createElement('tr');
    res.table.headers.forEach((h) => { const th = document.createElement('th'); th.textContent = h; htr.appendChild(th); });
    thead.appendChild(htr);
    const tbody = document.createElement('tbody');
    res.table.rows.forEach((r) => {
      const tr = document.createElement('tr');
      r.forEach((cell) => { const td = document.createElement('td'); td.textContent = String(cell); tr.appendChild(td); });
      tbody.appendChild(tr);
    });
    tbl.append(thead, tbody);
    wrap.appendChild(tbl);
    card.appendChild(wrap);
  }

  if (res.diff?.length) {
    const dlist = document.createElement('div');
    dlist.className = 'diff-list';
    for (const line of res.diff) {
      const el = document.createElement('div');
      el.className = `diff-line ${line.type}`;
      const prefix = line.type === 'added' ? '+ ' : line.type === 'removed' ? '- ' : '  ';
      el.textContent = prefix + line.text;
      dlist.appendChild(el);
    }
    card.appendChild(dlist);
  }

  if (res.text !== undefined) {
    const pre = document.createElement('pre');
    pre.className = res.kind === 'code' ? 'code-block' : 'text-output';
    pre.textContent = res.text;
    card.appendChild(pre);
  }

  if (res.note) {
    const p = document.createElement('p');
    p.className = 'muted-note';
    p.style.margin = '12px 0 0';
    p.textContent = res.note;
    card.appendChild(p);
  }
}
