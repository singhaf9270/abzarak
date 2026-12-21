import jalaali from 'jalaali-js';
import type { ToolImplementation } from '../../types/tool';
import { AbzarakError } from '../../errors/errorHandler';
import { formatFaNumber, toEnglishDigits, toPersianDigits } from '../../i18n/fa';

const JALALI_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
const FA_WEEKDAYS = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه'];

function playBeep(): void {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC(), osc = ctx.createOscillator(), g = ctx.createGain();
    osc.frequency.value = 880; g.gain.setValueAtTime(0.15, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(g); g.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.55);
  } catch { /* noop */ }
}

export function formatJalaliString(jy: number, jm: number, jd: number): string {
  return `${toPersianDigits(jy)}/${toPersianDigits(String(jm).padStart(2, '0'))}/${toPersianDigits(String(jd).padStart(2, '0'))}`;
}

export const DATETIME_TOOLS: Record<string, ToolImplementation> = {
  'gregorian-to-jalali': {
    id: 'gregorian-to-jalali',
    inputs: [{ name: 'date', label: 'تاریخ میلادی', type: 'date', required: true, defaultValue: new Date().toISOString().slice(0, 10) }],
    execute(values) {
      const [gy, gm, gd] = String(values.date ?? '').split('-').map(Number);
      if (!gy || !gm || !gd) throw new AbzarakError('VALIDATION_ERROR', 'تاریخ میلادی معتبر نیست.');
      const j = jalaali.toJalaali(gy, gm, gd);
      const dt = new Date(gy, gm - 1, gd);
      const slash = formatJalaliString(j.jy, j.jm, j.jd);
      const full = `${FA_WEEKDAYS[dt.getDay()]}، ${toPersianDigits(j.jd)} ${JALALI_MONTHS[j.jm - 1]} ${toPersianDigits(j.jy)}`;
      return {
        kind: 'stats',
        stats: [
          { label: 'تاریخ شمسی', value: slash, accent: true },
          { label: 'تاریخ کامل', value: full, accent: true },
          { label: 'وضعیت سال', value: jalaali.isLeapJalaaliYear(j.jy) ? 'سال کبیسه' : 'سال عادی' },
        ],
        copyText: `${slash} (${full})`,
      };
    },
  },
  'jalali-to-gregorian': {
    id: 'jalali-to-gregorian',
    inputs: [
      { name: 'jy', label: 'سال شمسی', type: 'number', required: true, defaultValue: 1405, min: 1200, max: 1600 },
      { name: 'jm', label: 'ماه شمسی', type: 'number', required: true, defaultValue: 10, min: 1, max: 12 },
      { name: 'jd', label: 'روز شمسی', type: 'number', required: true, defaultValue: 1, min: 1, max: 31 },
    ],
    execute(values) {
      const jy = Math.round(Number(toEnglishDigits(String(values.jy ?? '')))), jm = Math.round(Number(toEnglishDigits(String(values.jm ?? '')))), jd = Math.round(Number(toEnglishDigits(String(values.jd ?? ''))));
      if (!jalaali.isValidJalaaliDate(jy, jm, jd)) throw new AbzarakError('VALIDATION_ERROR', 'تاریخ شمسی معتبر نیست.');
      const g = jalaali.toGregorian(jy, jm, jd);
      const iso = `${g.gy}-${String(g.gm).padStart(2, '0')}-${String(g.gd).padStart(2, '0')}`;
      const dt = new Date(g.gy, g.gm - 1, g.gd);
      return {
        kind: 'stats',
        stats: [
          { label: 'تاریخ میلادی (ISO)', value: iso, accent: true },
          { label: 'روز هفته', value: FA_WEEKDAYS[dt.getDay()] },
          { label: 'سال کبیسه شمسی', value: jalaali.isLeapJalaaliYear(jy) ? 'بله' : 'خیر' },
        ],
        copyText: iso,
      };
    },
  },
  'date-diff': {
    id: 'date-diff',
    inputs: [
      { name: 'start', label: 'تاریخ شروع', type: 'date', required: true, defaultValue: '2026-01-01' },
      { name: 'end', label: 'تاریخ پایان', type: 'date', required: true, defaultValue: new Date().toISOString().slice(0, 10) },
    ],
    execute(values) {
      const d1 = new Date(String(values.start) + 'T00:00:00'), d2 = new Date(String(values.end) + 'T00:00:00');
      if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) throw new AbzarakError('VALIDATION_ERROR', 'تاریخ‌ها معتبر نیستند.');
      const days = Math.round(Math.abs(d2.getTime() - d1.getTime()) / 86_400_000);
      return {
        kind: 'stats',
        stats: [
          { label: 'کل روزها', value: `${toPersianDigits(days)} روز`, accent: true },
          { label: 'هفته و روز', value: `${toPersianDigits(Math.floor(days / 7))} هفته و ${toPersianDigits(days % 7)} روز` },
          { label: 'ساعت‌ها', value: `${toPersianDigits(days * 24)} ساعت` },
        ],
        copyText: `${days} days`,
      };
    },
  },
  'days-remaining': {
    id: 'days-remaining',
    inputs: [{ name: 'target', label: 'تاریخ هدف', type: 'date', required: true, defaultValue: '2027-03-21' }],
    execute(values) {
      const target = new Date(String(values.target) + 'T00:00:00');
      if (Number.isNaN(target.getTime())) throw new AbzarakError('VALIDATION_ERROR', 'تاریخ هدف معتبر نیست.');
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const diff = Math.round((target.getTime() - today.getTime()) / 86_400_000);
      const j = jalaali.toJalaali(target.getFullYear(), target.getMonth() + 1, target.getDate());
      return { kind: 'stats', stats: [{ label: diff >= 0 ? 'روزهای باقی‌مانده' : 'روزهای گذشته', value: `${toPersianDigits(Math.abs(diff))} روز`, accent: true }, { label: 'معادل شمسی', value: formatJalaliString(j.jy, j.jm, j.jd) }], copyText: String(diff) };
    },
  },
  'age-calculator': {
    id: 'age-calculator',
    inputs: [
      { name: 'jy', label: 'سال تولد شمسی', type: 'number', required: true, defaultValue: 1375, min: 1300, max: 1450 },
      { name: 'jm', label: 'ماه تولد شمسی', type: 'number', required: true, defaultValue: 6, min: 1, max: 12 },
      { name: 'jd', label: 'روز تولد شمسی', type: 'number', required: true, defaultValue: 15, min: 1, max: 31 },
    ],
    execute(values) {
      const jy = Number(values.jy), jm = Number(values.jm), jd = Number(values.jd);
      if (!jalaali.isValidJalaaliDate(jy, jm, jd)) throw new AbzarakError('VALIDATION_ERROR', 'تاریخ تولد شمسی معتبر نیست.');
      const g = jalaali.toGregorian(jy, jm, jd);
      const birth = new Date(g.gy, g.gm - 1, g.gd), now = new Date();
      if (birth > now) throw new AbzarakError('VALIDATION_ERROR', 'تاریخ تولد نمی‌تواند در آینده باشد.');
      const nowJ = jalaali.toJalaali(now.getFullYear(), now.getMonth() + 1, now.getDate());
      let y = nowJ.jy - jy, m = nowJ.jm - jm, d = nowJ.jd - jd;
      if (d < 0) { m--; d += jalaali.jalaaliMonthLength(nowJ.jm === 1 ? nowJ.jy - 1 : nowJ.jy, nowJ.jm === 1 ? 12 : nowJ.jm - 1); }
      if (m < 0) { y--; m += 12; }
      return {
        kind: 'stats',
        stats: [
          { label: 'سن دقیق', value: `${toPersianDigits(y)} سال و ${toPersianDigits(m)} ماه و ${toPersianDigits(d)} روز`, accent: true },
          { label: 'روزهای سپری‌شده', value: `${toPersianDigits(Math.floor((now.getTime() - birth.getTime()) / 86_400_000))} روز` },
          { label: 'روز هفته تولد', value: FA_WEEKDAYS[birth.getDay()] },
        ],
        copyText: `${y} سال و ${m} ماه و ${d} روز`,
      };
    },
  },
  'timestamp-tool': {
    id: 'timestamp-tool',
    inputs: [{ name: 'ts', label: 'Unix Timestamp (خالی = اکنون)', type: 'text', dir: 'ltr' }],
    execute(values) {
      const raw = toEnglishDigits(String(values.ts ?? '')).trim();
      const dt = raw ? new Date(Math.abs(Number(raw)) > 1e11 ? Number(raw) : Number(raw) * 1000) : new Date();
      if (Number.isNaN(dt.getTime())) throw new AbzarakError('VALIDATION_ERROR', 'Timestamp نامعتبر است.');
      const j = jalaali.toJalaali(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
      return { kind: 'stats', stats: [{ label: 'Timestamp (ثانیه)', value: String(Math.floor(dt.getTime() / 1000)), accent: true }, { label: 'شمسی', value: formatJalaliString(j.jy, j.jm, j.jd), accent: true }, { label: 'ISO', value: dt.toISOString() }], copyText: String(Math.floor(dt.getTime() / 1000)) };
    },
  },
  'world-clock': {
    id: 'world-clock',
    mount(container) {
      const cities = [
        { name: 'تهران', tz: 'Asia/Tehran' }, { name: 'برلین / مونیخ', tz: 'Europe/Berlin' },
        { name: 'لندن', tz: 'Europe/London' }, { name: 'دبی', tz: 'Asia/Dubai' },
        { name: 'استانبول', tz: 'Europe/Istanbul' }, { name: 'نیویورک', tz: 'America/New_York' },
        { name: 'توکیو', tz: 'Asia/Tokyo' }, { name: 'سیدنی', tz: 'Australia/Sydney' },
      ];
      const grid = document.createElement('div'); grid.className = 'clock-grid'; container.appendChild(grid);
      const render = () => {
        const now = new Date(); grid.replaceChildren();
        for (const c of cities) {
          const card = document.createElement('div'); card.className = 'clock-card';
          const n = document.createElement('div'); n.className = 'clock-city'; n.textContent = c.name;
          const t = document.createElement('div'); t.className = 'clock-time';
          t.textContent = new Intl.DateTimeFormat('fa-IR', { timeZone: c.tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now);
          const d = document.createElement('div'); d.className = 'clock-date';
          d.textContent = new Intl.DateTimeFormat('fa-IR', { timeZone: c.tz, weekday: 'long', month: 'short', day: 'numeric' }).format(now);
          card.append(n, t, d); grid.appendChild(card);
        }
      };
      render();
      const id = window.setInterval(render, 1000);
      return () => window.clearInterval(id);
    },
  },
  'timer-tool': {
    id: 'timer-tool',
    mount(container) {
      let remaining = 300, timerId: number | null = null;
      const wrap = document.createElement('div'); wrap.className = 'widget-stack';
      const row = document.createElement('div'); row.className = 'inline-fields';
      const minIn = document.createElement('input'); minIn.type = 'number'; minIn.className = 'input-control'; minIn.value = '5'; minIn.min = '0';
      const secIn = document.createElement('input'); secIn.type = 'number'; secIn.className = 'input-control'; secIn.value = '0'; secIn.min = '0'; secIn.max = '59';
      const display = document.createElement('div'); display.className = 'big-timer-display';
      const update = () => {
        const h = Math.floor(remaining / 3600), m = Math.floor((remaining % 3600) / 60), s = remaining % 60;
        display.textContent = toPersianDigits(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
      };
      const stop = () => { if (timerId !== null) { window.clearInterval(timerId); timerId = null; } };
      const startBtn = document.createElement('button'); startBtn.className = 'btn btn-primary'; startBtn.textContent = 'شروع';
      const pauseBtn = document.createElement('button'); pauseBtn.className = 'btn btn-secondary'; pauseBtn.textContent = 'توقف';
      const resetBtn = document.createElement('button'); resetBtn.className = 'btn btn-ghost'; resetBtn.textContent = 'بازنشانی';
      startBtn.onclick = () => {
        if (timerId !== null) return;
        if (remaining <= 0) remaining = Math.max(1, (Number(minIn.value) || 0) * 60 + (Number(secIn.value) || 0));
        timerId = window.setInterval(() => { remaining--; update(); if (remaining <= 0) { stop(); playBeep(); display.textContent = 'زمان تمام شد!'; } }, 1000);
      };
      pauseBtn.onclick = stop;
      resetBtn.onclick = () => { stop(); remaining = Math.max(0, (Number(minIn.value) || 0) * 60 + (Number(secIn.value) || 0)); update(); };
      minIn.onchange = () => resetBtn.click();
      secIn.onchange = () => resetBtn.click();
      const btns = document.createElement('div'); btns.className = 'action-row'; btns.append(startBtn, pauseBtn, resetBtn);
      row.append(minIn, secIn); wrap.append(row, display, btns); container.appendChild(wrap); update();
      return stop;
    },
  },
  'stopwatch-tool': {
    id: 'stopwatch-tool',
    mount(container) {
      let elapsed = 0, startTs = 0, rafId: number | null = null;
      const laps: string[] = [];
      const wrap = document.createElement('div'); wrap.className = 'widget-stack';
      const display = document.createElement('div'); display.className = 'big-timer-display';
      const fmt = (ms: number) => toPersianDigits(`${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}.${String(Math.floor((ms % 1000) / 10)).padStart(2, '0')}`);
      display.textContent = fmt(0);
      const list = document.createElement('ul'); list.className = 'simple-list';
      const tick = () => { display.textContent = fmt(elapsed + (performance.now() - startTs)); rafId = requestAnimationFrame(tick); };
      const startBtn = document.createElement('button'); startBtn.className = 'btn btn-primary'; startBtn.textContent = 'شروع';
      const lapBtn = document.createElement('button'); lapBtn.className = 'btn btn-secondary'; lapBtn.textContent = 'ثبت دور';
      const resetBtn = document.createElement('button'); resetBtn.className = 'btn btn-ghost'; resetBtn.textContent = 'بازنشانی';
      startBtn.onclick = () => {
        if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; elapsed += performance.now() - startTs; startBtn.textContent = 'ادامه'; }
        else { startTs = performance.now(); startBtn.textContent = 'توقف'; rafId = requestAnimationFrame(tick); }
      };
      lapBtn.onclick = () => {
        const cur = rafId !== null ? elapsed + (performance.now() - startTs) : elapsed;
        if (cur <= 0) return;
        const li = document.createElement('li'); li.textContent = `دور ${toPersianDigits(laps.length + 1)}: ${fmt(cur)}`;
        laps.push(li.textContent); list.prepend(li);
      };
      resetBtn.onclick = () => { if (rafId !== null) cancelAnimationFrame(rafId); rafId = null; elapsed = 0; laps.length = 0; startBtn.textContent = 'شروع'; display.textContent = fmt(0); list.replaceChildren(); };
      const btns = document.createElement('div'); btns.className = 'action-row'; btns.append(startBtn, lapBtn, resetBtn);
      wrap.append(display, btns, list); container.appendChild(wrap);
      return () => { if (rafId !== null) cancelAnimationFrame(rafId); };
    },
  },
  'countdown-tool': {
    id: 'countdown-tool',
    mount(container) {
      const wrap = document.createElement('div'); wrap.className = 'widget-stack';
      const targetIn = document.createElement('input'); targetIn.type = 'datetime-local'; targetIn.className = 'input-control';
      targetIn.value = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 16);
      const display = document.createElement('div'); display.className = 'big-timer-display';
      const render = () => {
        const diff = new Date(targetIn.value).getTime() - Date.now();
        if (Number.isNaN(diff)) { display.textContent = 'تاریخ هدف را انتخاب کنید'; return; }
        if (diff <= 0) { display.textContent = 'موعد فرا رسید!'; return; }
        const d = Math.floor(diff / 86_400_000), h = Math.floor((diff % 86_400_000) / 3_600_000), m = Math.floor((diff % 3_600_000) / 60_000), s = Math.floor((diff % 60_000) / 1000);
        display.textContent = `${toPersianDigits(d)} روز : ${toPersianDigits(h)} ساعت : ${toPersianDigits(m)} دقیقه : ${toPersianDigits(s)} ثانیه`;
      };
      targetIn.onchange = render; wrap.append(targetIn, display); container.appendChild(wrap); render();
      const id = window.setInterval(render, 1000);
      return () => window.clearInterval(id);
    },
  },
  'jalali-calendar': {
    id: 'jalali-calendar',
    mount(container) {
      const now = new Date(), todayJ = jalaali.toJalaali(now.getFullYear(), now.getMonth() + 1, now.getDate());
      let viewY = todayJ.jy, viewM = todayJ.jm;
      const wrap = document.createElement('div'); wrap.className = 'widget-stack';
      const header = document.createElement('div'); header.className = 'cal-header';
      const prevBtn = document.createElement('button'); prevBtn.className = 'btn btn-secondary'; prevBtn.textContent = 'ماه قبل';
      const title = document.createElement('h3'); title.className = 'cal-title';
      const nextBtn = document.createElement('button'); nextBtn.className = 'btn btn-secondary'; nextBtn.textContent = 'ماه بعد';
      header.append(prevBtn, title, nextBtn);
      const grid = document.createElement('div'); grid.className = 'cal-grid';
      const info = document.createElement('div'); info.className = 'info-banner';
      const render = () => {
        title.textContent = `${JALALI_MONTHS[viewM - 1]} ${toPersianDigits(viewY)}`;
        grid.replaceChildren();
        for (const h of ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']) { const e = document.createElement('div'); e.className = 'cal-weekday'; e.textContent = h; grid.appendChild(e); }
        const firstG = jalaali.toGregorian(viewY, viewM, 1);
        const offset = (new Date(firstG.gy, firstG.gm - 1, firstG.gd).getDay() + 1) % 7;
        for (let i = 0; i < offset; i++) grid.appendChild(document.createElement('div'));
        for (let d = 1; d <= jalaali.jalaaliMonthLength(viewY, viewM); d++) {
          const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cal-day';
          if (viewY === todayJ.jy && viewM === todayJ.jm && d === todayJ.jd) btn.classList.add('is-today');
          btn.textContent = toPersianDigits(d);
          btn.onclick = () => {
            const g = jalaali.toGregorian(viewY, viewM, d);
            info.textContent = `${FA_WEEKDAYS[new Date(g.gy, g.gm - 1, g.gd).getDay()]}، ${toPersianDigits(d)} ${JALALI_MONTHS[viewM - 1]} ${toPersianDigits(viewY)} — میلادی: ${g.gy}-${String(g.gm).padStart(2, '0')}-${String(g.gd).padStart(2, '0')}`;
          };
          grid.appendChild(btn);
        }
      };
      prevBtn.onclick = () => { viewM--; if (viewM < 1) { viewM = 12; viewY--; } render(); };
      nextBtn.onclick = () => { viewM++; if (viewM > 12) { viewM = 1; viewY++; } render(); };
      info.textContent = `امروز: ${toPersianDigits(todayJ.jd)} ${JALALI_MONTHS[todayJ.jm - 1]} ${toPersianDigits(todayJ.jy)}`;
      wrap.append(header, grid, info); container.appendChild(wrap); render();
    },
  },
  'time-converter': {
    id: 'time-converter',
    inputs: [
      { name: 'value', label: 'مقدار زمان', type: 'number', required: true, defaultValue: 2 },
      { name: 'unit', label: 'واحد', type: 'select', defaultValue: 'h', options: [{ value: 'ms', label: 'میلی‌ثانیه' }, { value: 's', label: 'ثانیه' }, { value: 'min', label: 'دقیقه' }, { value: 'h', label: 'ساعت' }, { value: 'd', label: 'روز' }, { value: 'wk', label: 'هفته' }] },
    ],
    execute(values) {
      const val = Number(toEnglishDigits(String(values.value ?? '')));
      if (!Number.isFinite(val)) throw new AbzarakError('VALIDATION_ERROR', 'مقدار عددی معتبر نیست.');
      const secs = val * (({ ms: 0.001, s: 1, min: 60, h: 3600, d: 86400, wk: 604800 } as Record<string, number>)[String(values.unit)] ?? 1);
      return {
        kind: 'table',
        table: { headers: ['واحد', 'معادل'], rows: [['میلی‌ثانیه', formatFaNumber(secs * 1000, 2)], ['ثانیه', formatFaNumber(secs, 4)], ['دقیقه', formatFaNumber(secs / 60, 4)], ['ساعت', formatFaNumber(secs / 3600, 4)], ['روز', formatFaNumber(secs / 86400, 5)], ['هفته', formatFaNumber(secs / 604800, 5)]] },
        copyText: `${secs}s`,
      };
    },
  },
};
