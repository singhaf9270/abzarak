import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';
import type { ToolImplementation } from '../../types/tool';
import { AbzarakError } from '../../errors/errorHandler';
import { generateSecurePassword } from '../dev/index';
import { validateFile } from '../../files/fileEngine';
import { formatBytes, formatFaNumber, toEnglishDigits, toPersianDigits } from '../../i18n/fa';

const ONES = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
const TEENS = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
const TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
const HUNDREDS = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
const SCALES = ['', 'هزار', 'میلیون', 'میلیارد', 'تریلیون', 'کوادریلیون'];

function threeDigits(n: number): string {
  const parts: string[] = [];
  const h = Math.floor(n / 100), rem = n % 100;
  if (h > 0) parts.push(HUNDREDS[h]);
  if (rem >= 10 && rem < 20) parts.push(TEENS[rem - 10]);
  else { if (Math.floor(rem / 10) > 0) parts.push(TENS[Math.floor(rem / 10)]); if (rem % 10 > 0) parts.push(ONES[rem % 10]); }
  return parts.join(' و ');
}

export function numberToPersianWords(rawInput: string | number): string {
  const clean = toEnglishDigits(String(rawInput)).replace(/[,،\s]/g, '').trim();
  if (!/^-?\d+$/.test(clean)) throw new AbzarakError('VALIDATION_ERROR', 'یک عدد صحیح معتبر وارد کنید.');
  const neg = clean.startsWith('-'), digits = neg ? clean.slice(1) : clean;
  if (digits.length > 18) throw new AbzarakError('VALIDATION_ERROR', 'حداکثر ۱۸ رقم پشتیبانی می‌شود.');
  let num = BigInt(digits);
  if (num === 0n) return 'صفر';
  const chunks: number[] = [];
  while (num > 0n) { chunks.push(Number(num % 1000n)); num /= 1000n; }
  const words: string[] = [];
  for (let i = chunks.length - 1; i >= 0; i--) {
    if (chunks[i] === 0) continue;
    const w = threeDigits(chunks[i]);
    words.push(SCALES[i] ? `${w} ${SCALES[i]}` : w);
  }
  return neg ? `منفی ${words.join(' و ')}` : words.join(' و ');
}

export function evaluatePasswordStrength(pw: string) {
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 32;
  const entropyBits = pool > 0 ? pw.length * Math.log2(pool) : 0;
  const suggestions: string[] = [];
  if (pw.length < 12) suggestions.push('طول گذرواژه را حداقل به ۱۲ کاراکتر برسانید.');
  if (!/[A-Z]/.test(pw)) suggestions.push('حروف بزرگ انگلیسی اضافه کنید.');
  if (!/[0-9]/.test(pw)) suggestions.push('حداقل یک عدد به کار ببرید.');
  if (!/[^a-zA-Z0-9]/.test(pw)) suggestions.push('نماد ویژه (!@#$) اضافه کنید.');
  if (/^(1234|password|qwerty|admin|1111)/i.test(pw)) suggestions.push('از الگوهای رایج و قابل حدس پرهیز کنید.');
  const label = entropyBits >= 80 && !suggestions.length ? 'بسیار قوی' : entropyBits >= 60 ? 'قوی' : entropyBits >= 42 ? 'متوسط' : entropyBits >= 28 ? 'ضعیف' : 'بسیار ضعیف';
  return { entropyBits, label, suggestions };
}

export function settleGroupExpenses(entries: { name: string; paid: number }[]) {
  const total = entries.reduce((s, e) => s + e.paid, 0);
  const perPerson = entries.length ? total / entries.length : 0;
  const debtors: { name: string; amt: number }[] = [], creditors: { name: string; amt: number }[] = [];
  for (const e of entries) {
    const diff = e.paid - perPerson;
    if (diff < -0.5) debtors.push({ name: e.name, amt: -diff });
    else if (diff > 0.5) creditors.push({ name: e.name, amt: diff });
  }
  debtors.sort((a, b) => b.amt - a.amt); creditors.sort((a, b) => b.amt - a.amt);
  const transfers: { from: string; to: string; amount: number }[] = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amt, creditors[j].amt);
    transfers.push({ from: debtors[i].name, to: creditors[j].name, amount: Math.round(pay) });
    debtors[i].amt -= pay; creditors[j].amt -= pay;
    if (debtors[i].amt <= 0.5) i++;
    if (creditors[j].amt <= 0.5) j++;
  }
  return { perPerson, total, transfers };
}

async function computeFileHashInWorker(file: File, algorithm: string, signal: AbortSignal, onProgress: (p: number, m?: string) => void): Promise<string> {
  const buffer = await file.arrayBuffer();
  if (signal.aborted) throw new AbzarakError('PROCESSING_ABORTED', 'محاسبه هش لغو شد.');
  if (typeof Worker !== 'undefined') {
    return new Promise<string>((resolve, reject) => {
      const worker = new Worker(new URL('../../workers/hash.worker.ts', import.meta.url), { type: 'module' });
      const onAbort = () => { worker.terminate(); reject(new AbzarakError('PROCESSING_ABORTED', 'عملیات لغو شد.')); };
      signal.addEventListener('abort', onAbort, { once: true });
      worker.onmessage = (e: MessageEvent<{ type: string; hex?: string; percent?: number; message?: string }>) => {
        if (e.data.type === 'progress') onProgress(e.data.percent ?? 50, 'در حال محاسبه در Web Worker...');
        else if (e.data.type === 'done' && e.data.hex) { signal.removeEventListener('abort', onAbort); worker.terminate(); resolve(e.data.hex); }
        else if (e.data.type === 'error') { signal.removeEventListener('abort', onAbort); worker.terminate(); reject(new AbzarakError('PROCESSING_FAILED', e.data.message || 'خطا')); }
      };
      worker.onerror = () => { signal.removeEventListener('abort', onAbort); worker.terminate(); reject(new AbzarakError('PROCESSING_FAILED', 'خطای Worker')); };
      worker.postMessage({ buffer, algorithm }, [buffer]);
    });
  }
  const digest = await crypto.subtle.digest(algorithm, buffer);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export const SECURITY_TOOLS: Record<string, ToolImplementation> = {
  'qr-code-maker': {
    id: 'qr-code-maker',
    inputs: [
      { name: 'content', label: 'لینک یا متن', type: 'textarea', rows: 3, required: true, placeholder: 'https://abzarak.ir' },
      { name: 'fg', label: 'رنگ کد', type: 'color', defaultValue: '#0D1220' },
      { name: 'bg', label: 'رنگ پس‌زمینه', type: 'color', defaultValue: '#FFFFFF' },
      { name: 'size', label: 'ابعاد (پیکسل)', type: 'number', defaultValue: 360, min: 150, max: 1024 },
    ],
    async execute(values, ctx) {
      const content = String(values.content ?? '').trim();
      if (!content) throw new AbzarakError('VALIDATION_ERROR', 'محتوای QR را وارد کنید.');
      const opts = { width: Math.min(1024, Math.max(150, Number(values.size) || 360)), margin: 2, color: { dark: String(values.fg || '#0D1220'), light: String(values.bg || '#FFFFFF') } };
      const pngBlob = await (await fetch(await QRCode.toDataURL(content, opts))).blob();
      const svgBlob = new Blob([await QRCode.toString(content, { type: 'svg', ...opts })], { type: 'image/svg+xml' });
      return { kind: 'image', imageUrl: ctx.registerObjectUrl(URL.createObjectURL(pngBlob)), downloads: [{ blob: pngBlob, filename: 'abzarak-qr.png', label: 'دانلود PNG' }, { blob: svgBlob, filename: 'abzarak-qr.svg', label: 'دانلود SVG' }], copyText: content };
    },
  },
  'barcode-maker': {
    id: 'barcode-maker',
    inputs: [
      { name: 'value', label: 'کد بارکد', type: 'text', dir: 'ltr', required: true, defaultValue: 'ABZARAK-2026' },
      { name: 'format', label: 'فرمت', type: 'select', defaultValue: 'CODE128', options: [{ value: 'CODE128', label: 'CODE128' }, { value: 'EAN13', label: 'EAN13' }, { value: 'CODE39', label: 'CODE39' }] },
    ],
    execute(values, ctx) {
      const val = String(values.value ?? '').trim();
      if (!val) throw new AbzarakError('VALIDATION_ERROR', 'مقدار بارکد را وارد کنید.');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      try { JsBarcode(svg, val, { format: String(values.format || 'CODE128'), background: '#FFFFFF', lineColor: '#0D1220', width: 2, height: 90, displayValue: true }); }
      catch { throw new AbzarakError('VALIDATION_ERROR', 'مقدار واردشده با فرمت بارکد سازگار نیست.'); }
      const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
      return { kind: 'image', imageUrl: ctx.registerObjectUrl(URL.createObjectURL(blob)), downloads: [{ blob, filename: `barcode-${val}.svg`, label: 'دانلود SVG' }], copyText: val };
    },
  },
  'password-gen': {
    id: 'password-gen',
    inputs: [
      { name: 'length', label: 'طول گذرواژه', type: 'range', min: 8, max: 64, step: 1, defaultValue: 18 },
      { name: 'upper', label: 'حروف بزرگ', type: 'checkbox', defaultValue: true },
      { name: 'lower', label: 'حروف کوچک', type: 'checkbox', defaultValue: true },
      { name: 'numbers', label: 'اعداد', type: 'checkbox', defaultValue: true },
      { name: 'symbols', label: 'نمادها', type: 'checkbox', defaultValue: true },
    ],
    execute(values) {
      const pw = generateSecurePassword({ length: Number(values.length) || 18, upper: Boolean(values.upper), lower: Boolean(values.lower), numbers: Boolean(values.numbers), symbols: Boolean(values.symbols) });
      const ev = evaluatePasswordStrength(pw);
      return { kind: 'composite', stats: [{ label: 'سطح امنیت', value: ev.label, accent: true }, { label: 'آنتروپی', value: `${formatFaNumber(ev.entropyBits, 1)} بیت` }], text: pw, copyText: pw, note: 'تولیدشده محلی در مرورگر؛ بدون ذخیره یا ارسال.' };
    },
  },
  'password-strength': {
    id: 'password-strength',
    inputs: [{ name: 'password', label: 'گذرواژه جهت بررسی محلی', type: 'text', dir: 'ltr', required: true }],
    execute(values) {
      const pw = String(values.password ?? '');
      if (!pw) throw new AbzarakError('VALIDATION_ERROR', 'گذرواژه‌ای وارد نشده است.');
      const ev = evaluatePasswordStrength(pw);
      return {
        kind: 'composite',
        stats: [{ label: 'ارزیابی', value: ev.label, accent: true }, { label: 'آنتروپی', value: `${formatFaNumber(ev.entropyBits, 1)} بیت`, accent: true }, { label: 'طول', value: `${toPersianDigits(pw.length)} کاراکتر` }],
        text: ev.suggestions.length ? 'توصیه‌ها:\n• ' + ev.suggestions.join('\n• ') : 'گذرواژه استانداردهای امنیتی قوی دارد ✓',
      };
    },
  },
  'file-sha256': {
    id: 'file-sha256',
    inputs: [
      { name: 'file', label: 'انتخاب فایل (تا ۱۰۰ مگابایت)', type: 'file', required: true },
      { name: 'algo', label: 'الگوریتم', type: 'select', defaultValue: 'SHA-256', options: [{ value: 'SHA-256', label: 'SHA-256' }, { value: 'SHA-512', label: 'SHA-512' }, { value: 'SHA-1', label: 'SHA-1' }] },
      { name: 'expected', label: 'هش مرجع برای تطبیق (اختیاری)', type: 'text', dir: 'ltr' },
    ],
    async execute(values, ctx) {
      const file = values.file instanceof File ? values.file : null;
      if (!file) throw new AbzarakError('FILE_INVALID', 'فایلی انتخاب نشده است.');
      await validateFile(file, { kind: 'any' });
      const algo = String(values.algo || 'SHA-256');
      const hex = await computeFileHashInWorker(file, algo, ctx.signal, ctx.onProgress);
      const expected = String(values.expected ?? '').trim().toLowerCase();
      const stats = [{ label: 'نام فایل', value: file.name }, { label: 'حجم', value: formatBytes(file.size) }, { label: 'الگوریتم', value: algo, accent: true }];
      if (expected) stats.push({ label: 'تطبیق با هش مرجع', value: expected === hex ? 'منطبق ✓' : 'عدم تطابق ✗', accent: true });
      return { kind: 'composite', stats, text: hex, copyText: hex };
    },
  },
  'random-id-gen': {
    id: 'random-id-gen',
    inputs: [
      { name: 'type', label: 'قالب', type: 'select', defaultValue: 'nanoid', options: [{ value: 'nanoid', label: 'NanoID' }, { value: 'hex', label: 'Hex' }, { value: 'numeric', label: 'عددی' }] },
      { name: 'length', label: 'طول', type: 'number', defaultValue: 21, min: 6, max: 64 },
      { name: 'count', label: 'تعداد', type: 'number', defaultValue: 5, min: 1, max: 100 },
    ],
    execute(values) {
      const len = Math.min(64, Math.max(6, Number(values.length) || 21)), count = Math.min(100, Math.max(1, Number(values.count) || 5));
      const alpha = values.type === 'hex' ? '0123456789abcdef' : values.type === 'numeric' ? '0123456789' : '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
      const out = Array.from({ length: count }, () => { const b = new Uint8Array(len); crypto.getRandomValues(b); return Array.from(b, (x) => alpha[x % alpha.length]).join(''); }).join('\n');
      return { kind: 'code', codeLanguage: 'text', text: out, copyText: out };
    },
  },
  'random-text-gen': {
    id: 'random-text-gen',
    inputs: [
      { name: 'lang', label: 'زبان', type: 'select', defaultValue: 'fa', options: [{ value: 'fa', label: 'فارسی' }, { value: 'en', label: 'انگلیسی' }] },
      { name: 'sentences', label: 'تعداد جملات', type: 'number', defaultValue: 5, min: 1, max: 40 },
    ],
    execute(values) {
      const fa = ['طراحی ماژولار پایداری نرم‌افزار را تضمین می‌کند.', 'پردازش محلی در مرورگر از حریم خصوصی کاربر محافظت می‌نماید.', 'فناوری PWA دسترسی آفلاین و سریع را در موبایل و دسکتاپ فراهم می‌کند.'];
      const en = ['Modular architecture ensures long-term software maintainability.', 'Client-side processing preserves strict user privacy.', 'Progressive Web Apps deliver fast offline utility across devices.'];
      const pool = values.lang === 'en' ? en : fa;
      const out = Array.from({ length: Math.min(40, Math.max(1, Number(values.sentences) || 5)) }, () => pool[Math.floor(Math.random() * pool.length)]).join(' ');
      return { kind: 'text', text: out, copyText: out };
    },
  },
  'persian-english-digits': {
    id: 'persian-english-digits',
    inputs: [
      { name: 'text', label: 'متن دارای اعداد', type: 'textarea', rows: 6, required: true },
      { name: 'target', label: 'تبدیل به', type: 'select', defaultValue: 'fa', options: [{ value: 'fa', label: 'ارقام فارسی (۰-۹)' }, { value: 'en', label: 'ارقام انگلیسی (0-9)' }] },
    ],
    execute(values) {
      const raw = String(values.text ?? '');
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'متنی وارد نشده است.');
      const en = toEnglishDigits(raw);
      const out = values.target === 'en' ? en : toPersianDigits(en);
      return { kind: 'text', text: out, copyText: out };
    },
  },
  'number-to-words': {
    id: 'number-to-words',
    inputs: [
      { name: 'num', label: 'عدد صحیح', type: 'text', dir: 'ltr', required: true, placeholder: '14500000' },
      { name: 'currency', label: 'واحد پولی', type: 'select', defaultValue: 'none', options: [{ value: 'none', label: 'بدون واحد' }, { value: 'toman', label: 'تومان' }, { value: 'rial', label: 'ریال' }] },
    ],
    execute(values) {
      const out = numberToPersianWords(String(values.num ?? '')) + (values.currency === 'toman' ? ' تومان' : values.currency === 'rial' ? ' ریال' : '');
      return { kind: 'stats', stats: [{ label: 'معادل به حروف', value: out, accent: true }], copyText: out };
    },
  },
  'expense-splitter': {
    id: 'expense-splitter',
    inputs: [{ name: 'lines', label: 'پرداختی هر نفر (هر خط: نام: مبلغ)', type: 'textarea', rows: 7, required: true, defaultValue: 'علی: 600000\nسارا: 300000\nرضا: 0\nمریم: 100000' }],
    execute(values) {
      const entries: { name: string; paid: number }[] = [];
      for (const line of String(values.lines ?? '').split(/\r?\n/)) {
        const t = line.trim();
        if (!t) continue;
        const [n, a] = t.split(/[:：=-]/);
        if (!n || a === undefined) throw new AbzarakError('VALIDATION_ERROR', `قالب خط نامعتبر: ${t}`);
        const paid = Number(toEnglishDigits(a).replace(/[,،\s]/g, ''));
        if (!Number.isFinite(paid) || paid < 0) throw new AbzarakError('VALIDATION_ERROR', `مبلغ نامعتبر برای ${n.trim()}`);
        entries.push({ name: n.trim(), paid });
      }
      if (entries.length < 2) throw new AbzarakError('VALIDATION_ERROR', 'حداقل دو نفر وارد کنید.');
      const res = settleGroupExpenses(entries);
      return {
        kind: 'composite',
        stats: [{ label: 'مجموع مخارج', value: `${formatFaNumber(res.total)} تومان`, accent: true }, { label: 'سهم هر نفر', value: `${formatFaNumber(Math.round(res.perPerson))} تومان`, accent: true }],
        table: { headers: ['بدهکار', 'بستانکار', 'مبلغ تسویه'], rows: res.transfers.length ? res.transfers.map((tr) => [tr.from, tr.to, `${formatFaNumber(tr.amount)} تومان`]) : [['—', '—', 'حساب‌ها تسویه است ✓']] },
        copyText: res.transfers.map((tr) => `${tr.from} -> ${tr.to}: ${tr.amount}`).join('\n') || 'همه حساب‌ها تسویه است',
      };
    },
  },
};
