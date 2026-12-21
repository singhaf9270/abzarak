import type { ToolImplementation } from '../../types/tool';
import { AbzarakError } from '../../errors/errorHandler';
import { triggerSafeDownload } from '../../files/fileEngine';
import { toPersianDigits } from '../../i18n/fa';

interface Flashcard { id: string; front: string; back: string; }
export interface Sm2Card { id: string; front: string; back: string; reps: number; interval: number; ease: number; nextDue: number; }

export function sm2Review(card: Sm2Card, quality: 1 | 3 | 4 | 5): Sm2Card {
  let { reps, interval, ease } = card;
  if (quality < 3) { reps = 0; interval = 1; }
  else { interval = reps === 0 ? 1 : reps === 1 ? 6 : Math.round(interval * ease); reps++; }
  ease = Math.max(1.3, ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
  return { ...card, reps, interval, ease: Number(ease.toFixed(2)), nextDue: Date.now() + interval * 86_400_000 };
}

export const STUDY_TOOLS: Record<string, ToolImplementation> = {
  flashcards: {
    id: 'flashcards',
    mount(container, ctx) {
      const KEY = 'study:flashcards';
      let cards: Flashcard[] = [], idx = 0, flipped = false;
      const wrap = document.createElement('div'); wrap.className = 'widget-stack';
      const form = document.createElement('div'); form.className = 'inline-fields';
      const fIn = document.createElement('input'); fIn.className = 'input-control'; fIn.placeholder = 'روی کارت (پرسش/واژه)';
      const bIn = document.createElement('input'); bIn.className = 'input-control'; bIn.placeholder = 'پشت کارت (پاسخ/معنی)';
      const addBtn = document.createElement('button'); addBtn.className = 'btn btn-primary'; addBtn.textContent = 'افزودن کارت';
      form.append(fIn, bIn, addBtn);
      const cardBox = document.createElement('button'); cardBox.type = 'button'; cardBox.className = 'flashcard-stage';
      const nav = document.createElement('div'); nav.className = 'action-row';
      const prev = document.createElement('button'); prev.className = 'btn btn-secondary'; prev.textContent = 'قبلی';
      const next = document.createElement('button'); next.className = 'btn btn-secondary'; next.textContent = 'بعدی';
      const del = document.createElement('button'); del.className = 'btn btn-danger-soft'; del.textContent = 'حذف';
      const exp = document.createElement('button'); exp.className = 'btn btn-ghost'; exp.textContent = 'دانلود JSON';
      nav.append(prev, next, del, exp);
      const render = () => {
        cardBox.replaceChildren();
        if (!cards.length) { cardBox.textContent = 'هنوز کارتی ثبت نشده است.'; return; }
        idx = ((idx % cards.length) + cards.length) % cards.length;
        const c = cards[idx];
        const badge = document.createElement('span'); badge.className = 'pill-badge';
        badge.textContent = `${flipped ? 'پشت کارت' : 'روی کارت'} • ${toPersianDigits(idx + 1)} از ${toPersianDigits(cards.length)}`;
        const txt = document.createElement('div'); txt.className = 'flashcard-text'; txt.textContent = flipped ? c.back : c.front;
        const hint = document.createElement('small'); hint.textContent = 'برای برگرداندن کلیک کنید';
        cardBox.append(badge, txt, hint);
      };
      const save = async () => { await ctx.storage.set(KEY, cards); render(); };
      cardBox.onclick = () => { if (cards.length) { flipped = !flipped; render(); } };
      prev.onclick = () => { flipped = false; idx--; render(); };
      next.onclick = () => { flipped = false; idx++; render(); };
      del.onclick = async () => { if (!cards.length) return; cards.splice(idx, 1); flipped = false; await save(); };
      addBtn.onclick = async () => {
        if (!fIn.value.trim() || !bIn.value.trim()) return;
        cards.push({ id: String(Date.now()), front: fIn.value.trim(), back: bIn.value.trim() });
        fIn.value = ''; bIn.value = ''; idx = cards.length - 1; flipped = false; await save();
      };
      exp.onclick = () => triggerSafeDownload(new Blob([JSON.stringify(cards, null, 2)], { type: 'application/json' }), 'abzarak-flashcards.json');
      wrap.append(form, cardBox, nav); container.appendChild(wrap);
      ctx.storage.get<Flashcard[]>(KEY, [{ id: 's1', front: 'PWA چیست؟', back: 'وب‌اپلیکیشن پیش‌رونده قابل نصب با قابلیت آفلاین' }]).then((s) => { cards = s; render(); });
    },
  },
  pomodoro: {
    id: 'pomodoro',
    mount(container, ctx) {
      const KEY = 'study:pomodoro-count';
      const MODES = { work: 1500, short: 300, long: 900 };
      let mode: keyof typeof MODES = 'work', rem = MODES.work, tid: number | null = null, done = 0;
      const wrap = document.createElement('div'); wrap.className = 'widget-stack';
      const tabs = document.createElement('div'); tabs.className = 'action-row';
      const display = document.createElement('div'); display.className = 'big-timer-display';
      const stats = document.createElement('div'); stats.className = 'info-banner';
      const stop = () => { if (tid !== null) { window.clearInterval(tid); tid = null; } };
      const update = () => {
        display.textContent = toPersianDigits(`${String(Math.floor(rem / 60)).padStart(2, '0')}:${String(rem % 60).padStart(2, '0')}`);
        stats.textContent = `نشست‌های تکمیل‌شده: ${toPersianDigits(done)}`;
      };
      const setMode = (m: keyof typeof MODES) => { stop(); mode = m; rem = MODES[m]; update(); };
      ([['work', 'تمرکز (۲۵د)'], ['short', 'استراحت کوتاه (۵د)'], ['long', 'استراحت بلند (۱۵د)']] as const).forEach(([k, l]) => {
        const b = document.createElement('button'); b.className = 'btn btn-secondary'; b.textContent = l; b.onclick = () => setMode(k); tabs.appendChild(b);
      });
      const start = document.createElement('button'); start.className = 'btn btn-primary'; start.textContent = 'شروع';
      const pause = document.createElement('button'); pause.className = 'btn btn-secondary'; pause.textContent = 'توقف';
      const reset = document.createElement('button'); reset.className = 'btn btn-ghost'; reset.textContent = 'بازنشانی';
      start.onclick = () => {
        if (tid !== null) return;
        tid = window.setInterval(async () => { rem--; if (rem <= 0) { stop(); if (mode === 'work') { done++; await ctx.storage.set(KEY, done); } rem = 0; } update(); }, 1000);
      };
      pause.onclick = stop; reset.onclick = () => setMode(mode);
      const ctrl = document.createElement('div'); ctrl.className = 'action-row'; ctrl.append(start, pause, reset);
      wrap.append(tabs, display, ctrl, stats); container.appendChild(wrap);
      ctx.storage.get<number>(KEY, 0).then((n) => { done = n; update(); });
      return stop;
    },
  },
  'quick-notes': {
    id: 'quick-notes',
    mount(container, ctx) {
      const KEY = 'study:quick-notes';
      const wrap = document.createElement('div'); wrap.className = 'widget-stack';
      const area = document.createElement('textarea'); area.className = 'input-control'; area.rows = 11; area.placeholder = 'یادداشت خود را بنویسید (ذخیره خودکار محلی)...';
      const status = document.createElement('div'); status.className = 'muted-note'; status.textContent = 'آماده';
      const row = document.createElement('div'); row.className = 'action-row';
      const dl = document.createElement('button'); dl.className = 'btn btn-primary'; dl.textContent = 'دانلود Markdown';
      const clr = document.createElement('button'); clr.className = 'btn btn-danger-soft'; clr.textContent = 'پاک‌کردن';
      row.append(dl, clr);
      let t: number | null = null;
      area.oninput = () => {
        status.textContent = 'در حال ذخیره...';
        if (t) window.clearTimeout(t);
        t = window.setTimeout(async () => { await ctx.storage.set(KEY, area.value); status.textContent = 'ذخیره محلی انجام شد ✓'; }, 300);
      };
      dl.onclick = () => triggerSafeDownload(new Blob([area.value], { type: 'text/markdown;charset=utf-8' }), 'abzarak-note.md');
      clr.onclick = async () => { area.value = ''; await ctx.storage.set(KEY, ''); status.textContent = 'پاک شد.'; };
      wrap.append(area, status, row); container.appendChild(wrap);
      ctx.storage.get<string>(KEY, '').then((s) => { area.value = s; });
      return () => { if (t) window.clearTimeout(t); };
    },
  },
  'study-planner': {
    id: 'study-planner',
    mount(container, ctx) {
      interface Task { id: string; title: string; minutes: number; done: boolean; }
      const KEY = 'study:planner';
      let tasks: Task[] = [];
      const wrap = document.createElement('div'); wrap.className = 'widget-stack';
      const row = document.createElement('div'); row.className = 'inline-fields';
      const tIn = document.createElement('input'); tIn.className = 'input-control'; tIn.placeholder = 'عنوان درس';
      const mIn = document.createElement('input'); mIn.type = 'number'; mIn.className = 'input-control'; mIn.value = '45';
      const add = document.createElement('button'); add.className = 'btn btn-primary'; add.textContent = 'افزودن';
      row.append(tIn, mIn, add);
      const sum = document.createElement('div'); sum.className = 'info-banner';
      const list = document.createElement('ul'); list.className = 'interactive-list';
      const render = () => {
        const tot = tasks.reduce((s, x) => s + x.minutes, 0), dn = tasks.filter((x) => x.done).reduce((s, x) => s + x.minutes, 0);
        sum.textContent = `پیشرفت: ${toPersianDigits(tot ? Math.round((dn / tot) * 100) : 0)}٪ (${toPersianDigits(dn)} از ${toPersianDigits(tot)} دقیقه)`;
        list.replaceChildren();
        for (const task of tasks) {
          const li = document.createElement('li'); if (task.done) li.className = 'is-done';
          const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = task.done;
          cb.onchange = async () => { task.done = cb.checked; await ctx.storage.set(KEY, tasks); render(); };
          const sp = document.createElement('span'); sp.textContent = `${task.title} — ${toPersianDigits(task.minutes)} دقیقه`;
          const d = document.createElement('button'); d.className = 'btn btn-ghost btn-sm'; d.textContent = 'حذف';
          d.onclick = async () => { tasks = tasks.filter((x) => x.id !== task.id); await ctx.storage.set(KEY, tasks); render(); };
          li.append(cb, sp, d); list.appendChild(li);
        }
      };
      add.onclick = async () => {
        if (!tIn.value.trim()) return;
        tasks.push({ id: String(Date.now()), title: tIn.value.trim(), minutes: Math.max(5, Number(mIn.value) || 30), done: false });
        tIn.value = ''; await ctx.storage.set(KEY, tasks); render();
      };
      wrap.append(row, sum, list); container.appendChild(wrap);
      ctx.storage.get<Task[]>(KEY, []).then((s) => { tasks = s; render(); });
    },
  },
  'question-generator': {
    id: 'question-generator',
    inputs: [
      { name: 'text', label: 'متن درسی', type: 'textarea', rows: 8, required: true },
      { name: 'maxQ', label: 'حداکثر سؤال', type: 'number', defaultValue: 6, min: 1, max: 20 },
    ],
    execute(values) {
      const sentences = String(values.text ?? '').split(/[.!?؟\n]+/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 5);
      if (!sentences.length) throw new AbzarakError('VALIDATION_ERROR', 'حداقل یک جمله کامل (۵ کلمه یا بیشتر) وارد کنید.');
      const rows = sentences.slice(0, Math.min(20, Math.max(1, Number(values.maxQ) || 6))).map((s, idx) => {
        const words = s.split(/\s+/);
        let best = 0, bestLen = 0;
        words.forEach((w, i) => { const len = w.replace(/[^\p{L}]/gu, '').length; if (len > bestLen) { bestLen = len; best = i; } });
        return [toPersianDigits(idx + 1), words.map((w, i) => (i === best ? '________' : w)).join(' '), words[best]];
      });
      return { kind: 'table', table: { headers: ['شماره', 'پرسش جای‌خالی', 'پاسخ کلیدی'], rows }, copyText: rows.map(([n, q, a]) => `${n}) ${q}\nپاسخ: ${a}`).join('\n\n') };
    },
  },
  'reading-list': {
    id: 'reading-list',
    mount(container, ctx) {
      interface Book { id: string; title: string; status: 'todo' | 'reading' | 'done'; }
      const KEY = 'study:reading-list';
      let items: Book[] = [];
      const labels = { todo: 'در صف مطالعه', reading: 'در حال مطالعه', done: 'تکمیل‌شده ✓' };
      const wrap = document.createElement('div'); wrap.className = 'widget-stack';
      const row = document.createElement('div'); row.className = 'inline-fields';
      const inp = document.createElement('input'); inp.className = 'input-control'; inp.placeholder = 'عنوان کتاب یا مقاله';
      const add = document.createElement('button'); add.className = 'btn btn-primary'; add.textContent = 'افزودن';
      row.append(inp, add);
      const list = document.createElement('ul'); list.className = 'interactive-list';
      const render = () => {
        list.replaceChildren();
        for (const item of items) {
          const li = document.createElement('li');
          const sp = document.createElement('span'); sp.textContent = item.title;
          const st = document.createElement('button'); st.className = 'btn btn-secondary btn-sm'; st.textContent = labels[item.status];
          st.onclick = async () => { item.status = item.status === 'todo' ? 'reading' : item.status === 'reading' ? 'done' : 'todo'; await ctx.storage.set(KEY, items); render(); };
          const d = document.createElement('button'); d.className = 'btn btn-ghost btn-sm'; d.textContent = 'حذف';
          d.onclick = async () => { items = items.filter((x) => x.id !== item.id); await ctx.storage.set(KEY, items); render(); };
          li.append(sp, st, d); list.appendChild(li);
        }
      };
      add.onclick = async () => { if (!inp.value.trim()) return; items.unshift({ id: String(Date.now()), title: inp.value.trim(), status: 'todo' }); inp.value = ''; await ctx.storage.set(KEY, items); render(); };
      wrap.append(row, list); container.appendChild(wrap);
      ctx.storage.get<Book[]>(KEY, []).then((s) => { items = s; render(); });
    },
  },
  'vocab-notebook': {
    id: 'vocab-notebook',
    mount(container, ctx) {
      interface Entry { id: string; word: string; meaning: string; example: string; }
      const KEY = 'study:vocab';
      let entries: Entry[] = [];
      const wrap = document.createElement('div'); wrap.className = 'widget-stack';
      const row = document.createElement('div'); row.className = 'inline-fields';
      const wIn = document.createElement('input'); wIn.className = 'input-control'; wIn.dir = 'auto'; wIn.placeholder = 'واژه';
      const mIn = document.createElement('input'); mIn.className = 'input-control'; mIn.placeholder = 'معنی';
      const eIn = document.createElement('input'); eIn.className = 'input-control'; eIn.dir = 'auto'; eIn.placeholder = 'مثال (اختیاری)';
      const add = document.createElement('button'); add.className = 'btn btn-primary'; add.textContent = 'ثبت';
      row.append(wIn, mIn, eIn, add);
      const qIn = document.createElement('input'); qIn.className = 'input-control'; qIn.placeholder = 'جست‌وجو در واژگان...';
      const exp = document.createElement('button'); exp.className = 'btn btn-secondary'; exp.textContent = 'خروجی CSV';
      const list = document.createElement('ul'); list.className = 'interactive-list';
      const render = () => {
        const q = qIn.value.trim().toLowerCase();
        list.replaceChildren();
        for (const item of entries.filter((x) => !q || x.word.toLowerCase().includes(q) || x.meaning.toLowerCase().includes(q))) {
          const li = document.createElement('li');
          const box = document.createElement('div');
          const st = document.createElement('strong'); st.textContent = `${item.word} — ${item.meaning}`; box.appendChild(st);
          if (item.example) { const ex = document.createElement('div'); ex.className = 'muted-note'; ex.textContent = item.example; box.appendChild(ex); }
          const d = document.createElement('button'); d.className = 'btn btn-ghost btn-sm'; d.textContent = 'حذف';
          d.onclick = async () => { entries = entries.filter((x) => x.id !== item.id); await ctx.storage.set(KEY, entries); render(); };
          li.append(box, d); list.appendChild(li);
        }
      };
      add.onclick = async () => {
        if (!wIn.value.trim() || !mIn.value.trim()) return;
        entries.unshift({ id: String(Date.now()), word: wIn.value.trim(), meaning: mIn.value.trim(), example: eIn.value.trim() });
        wIn.value = ''; mIn.value = ''; eIn.value = ''; await ctx.storage.set(KEY, entries); render();
      };
      qIn.oninput = render;
      exp.onclick = () => triggerSafeDownload(new Blob(['\uFEFFword,meaning,example\n' + entries.map((e) => `"${e.word}","${e.meaning}","${e.example}"`).join('\n')], { type: 'text/csv;charset=utf-8' }), 'abzarak-vocab.csv');
      wrap.append(row, qIn, exp, list); container.appendChild(wrap);
      ctx.storage.get<Entry[]>(KEY, []).then((s) => { entries = s; render(); });
    },
  },
  'spaced-repetition': {
    id: 'spaced-repetition',
    mount(container, ctx) {
      const KEY = 'study:sm2-cards';
      let deck: Sm2Card[] = [], revealed = false;
      const wrap = document.createElement('div'); wrap.className = 'widget-stack';
      const form = document.createElement('div'); form.className = 'inline-fields';
      const fIn = document.createElement('input'); fIn.className = 'input-control'; fIn.placeholder = 'پرسش / واژه';
      const bIn = document.createElement('input'); bIn.className = 'input-control'; bIn.placeholder = 'پاسخ';
      const add = document.createElement('button'); add.className = 'btn btn-primary'; add.textContent = 'افزودن';
      form.append(fIn, bIn, add);
      const stage = document.createElement('div'); stage.className = 'flashcard-stage';
      const bar = document.createElement('div'); bar.className = 'action-row';
      const render = () => {
        const due = deck.filter((c) => c.nextDue <= Date.now());
        stage.replaceChildren(); bar.replaceChildren();
        if (!due.length) { stage.textContent = deck.length ? `تمام ${toPersianDigits(deck.length)} کارت امروز مرور شدند ✓` : 'کارتی ثبت نشده است.'; return; }
        const cur = due[0];
        const badge = document.createElement('span'); badge.className = 'pill-badge'; badge.textContent = `صف امروز: ${toPersianDigits(due.length)} • فاصله: ${toPersianDigits(cur.interval)} روز`;
        const q = document.createElement('div'); q.className = 'flashcard-text'; q.textContent = cur.front;
        stage.append(badge, q);
        if (!revealed) {
          const show = document.createElement('button'); show.className = 'btn btn-primary'; show.textContent = 'نمایش پاسخ';
          show.onclick = () => { revealed = true; render(); }; bar.appendChild(show);
        } else {
          const ans = document.createElement('div'); ans.className = 'info-banner'; ans.textContent = cur.back; stage.appendChild(ans);
          ([[1, 'دوباره'], [3, 'سخت'], [4, 'خوب'], [5, 'آسان']] as const).forEach(([qVal, lbl]) => {
            const btn = document.createElement('button'); btn.className = qVal === 1 ? 'btn btn-danger-soft' : 'btn btn-secondary'; btn.textContent = lbl;
            btn.onclick = async () => { const i = deck.findIndex((c) => c.id === cur.id); if (i >= 0) deck[i] = sm2Review(cur, qVal); revealed = false; await ctx.storage.set(KEY, deck); render(); };
            bar.appendChild(btn);
          });
        }
      };
      add.onclick = async () => {
        if (!fIn.value.trim() || !bIn.value.trim()) return;
        deck.push({ id: String(Date.now()), front: fIn.value.trim(), back: bIn.value.trim(), reps: 0, interval: 0, ease: 2.5, nextDue: Date.now() });
        fIn.value = ''; bIn.value = ''; await ctx.storage.set(KEY, deck); render();
      };
      wrap.append(form, stage, bar); container.appendChild(wrap);
      ctx.storage.get<Sm2Card[]>(KEY, []).then((s) => { deck = s; render(); });
    },
  },
};
