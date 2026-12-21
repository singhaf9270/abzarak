import QRCode from 'qrcode';
import jalaali from 'jalaali-js';
import type { ToolImplementation } from '../../types/tool';
import { AbzarakError } from '../../errors/errorHandler';
import { formatBytes, formatFaNumber, toPersianDigits } from '../../i18n/fa';

function utf8ToBase64(str: string, urlSafe = false): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  let b64 = btoa(binary);
  if (urlSafe) b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return b64;
}

function base64ToUtf8(b64: string): string {
  let clean = b64.trim().replace(/-/g, '+').replace(/_/g, '/');
  while (clean.length % 4 !== 0) clean += '=';
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}

function sortJsonKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortJsonKeys);
  if (value && typeof value === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = sortJsonKeys((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

function jsonStats(value: unknown, depth = 1): { keys: number; maxDepth: number } {
  if (Array.isArray(value)) {
    let keys = 0, maxDepth = depth;
    for (const item of value) { const sub = jsonStats(item, depth + 1); keys += sub.keys; maxDepth = Math.max(maxDepth, sub.maxDepth); }
    return { keys, maxDepth };
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    let keys = entries.length, maxDepth = depth;
    for (const [, v] of entries) { const sub = jsonStats(v, depth + 1); keys += sub.keys; maxDepth = Math.max(maxDepth, sub.maxDepth); }
    return { keys, maxDepth };
  }
  return { keys: 0, maxDepth: depth };
}

function formatXmlString(xml: string, indentSize = 2): string {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const parseErr = doc.querySelector('parsererror');
  if (parseErr) throw new AbzarakError('VALIDATION_ERROR', `ساختار XML معتبر نیست: ${parseErr.textContent?.slice(0, 120) ?? ''}`);
  const tokens = new XMLSerializer().serializeToString(doc).replace(/(>)(<)(\/?)/g, '$1\n$2$3').split('\n');
  let pad = 0;
  const indent = ' '.repeat(indentSize);
  return tokens.map((line) => {
    const t = line.trim();
    if (/^<\/\w/.test(t)) pad = Math.max(0, pad - 1);
    const out = indent.repeat(pad) + t;
    if (/^<\w[^>]*[^/]>$/.test(t) && !/<\/\w+>$/.test(t)) pad++;
    return out;
  }).join('\n');
}

function secureRandomInt(max: number): number {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / max) * max;
  let val = 0;
  do { crypto.getRandomValues(buf); val = buf[0]; } while (val >= limit);
  return val % max;
}

export function generateSecurePassword(opts: { length: number; upper: boolean; lower: boolean; numbers: boolean; symbols: boolean }): string {
  let pool = '';
  const required: string[] = [];
  if (opts.upper) { pool += 'ABCDEFGHJKLMNPQRSTUVWXYZ'; required.push('ABCDEFGHJKLMNPQRSTUVWXYZ'); }
  if (opts.lower) { pool += 'abcdefghijkmnopqrstuvwxyz'; required.push('abcdefghijkmnopqrstuvwxyz'); }
  if (opts.numbers) { pool += '23456789'; required.push('23456789'); }
  if (opts.symbols) { pool += '!@#$%^&*()-_=+[]{}'; required.push('!@#$%^&*()-_=+[]{}'); }
  if (!pool) throw new AbzarakError('VALIDATION_ERROR', 'حداقل یک مجموعه کاراکتر را انتخاب کنید.');
  const len = Math.max(required.length, Math.min(128, opts.length));
  const chars: string[] = [];
  for (const s of required) chars.push(s[secureRandomInt(s.length)]);
  while (chars.length < len) chars.push(pool[secureRandomInt(pool.length)]);
  for (let i = chars.length - 1; i > 0; i--) { const j = secureRandomInt(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
  return chars.join('');
}

export function hexToRgbValues(hexInput: string): { r: number; g: number; b: number; hex: string } {
  const clean = hexInput.trim().replace(/^#/, '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) throw new AbzarakError('VALIDATION_ERROR', 'کد رنگ HEX معتبر نیست (مثال: #6D5DFC).');
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255, hex: `#${full.toUpperCase()}` };
}

export function rgbToHslValues(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

const FA_LOREM = [
  'لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ و با استفاده از طراحان گرافیک است. چاپگرها و متون بلکه روزنامه و مجله در ستون و سطرآنچنان که لازم است و برای شرایط فعلی فناوری مورد نیاز می‌باشد.',
  'در این صورت می‌توان امید داشت که تمام دشواری‌های موجود در ارائه راهکارها و شرایط سخت تایپ به پایان رسد و زمان مورد نیاز شامل حروف‌چینی دستاوردهای اصلی و جوابگوی سوالات پیوسته اهل دنیای موجود طراحی اساساً مورد استفاده قرار گیرد.',
];
const EN_LOREM = [
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
  'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
];

export const DEV_TOOLS: Record<string, ToolImplementation> = {
  'json-formatter': {
    id: 'json-formatter',
    inputs: [
      { name: 'json', label: 'کد JSON', type: 'textarea', rows: 8, dir: 'ltr', required: true, placeholder: '{"name":"Abzarak","offline":true}' },
      { name: 'indent', label: 'تورفتگی', type: 'select', defaultValue: '2', options: [{ value: '2', label: '۲ فاصله' }, { value: '4', label: '۴ فاصله' }] },
      { name: 'sortKeys', label: 'مرتب‌سازی کلیدها', type: 'checkbox', defaultValue: false },
    ],
    execute(values) {
      const raw = String(values.json ?? '').trim();
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'کد JSON را وارد کنید.');
      const parsed = JSON.parse(raw);
      const out = JSON.stringify(values.sortKeys ? sortJsonKeys(parsed) : parsed, null, Number(values.indent) || 2);
      return { kind: 'code', codeLanguage: 'json', text: out, copyText: out };
    },
  },
  'json-validator': {
    id: 'json-validator',
    inputs: [{ name: 'json', label: 'متن JSON', type: 'textarea', rows: 8, dir: 'ltr', required: true }],
    execute(values) {
      const raw = String(values.json ?? '').trim();
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'متن JSON خالی است.');
      try {
        const parsed = JSON.parse(raw);
        const st = jsonStats(parsed);
        const rootType = Array.isArray(parsed) ? 'Array' : parsed === null ? 'null' : typeof parsed;
        return {
          kind: 'stats',
          stats: [
            { label: 'وضعیت اعتبار', value: 'معتبر ✓', accent: true },
            { label: 'نوع ریشه', value: rootType },
            { label: 'تعداد کلیدها', value: toPersianDigits(st.keys) },
            { label: 'عمق ساختار', value: toPersianDigits(st.maxDepth) },
            { label: 'حجم بایتی', value: formatBytes(new TextEncoder().encode(raw).length) },
          ],
          copyText: `Valid JSON | Type: ${rootType} | Keys: ${st.keys}`,
        };
      } catch (err) {
        throw new AbzarakError('VALIDATION_ERROR', `ساختار JSON نامعتبر است: ${err instanceof Error ? err.message : 'خطای نحوی'}`);
      }
    },
  },
  'json-minifier': {
    id: 'json-minifier',
    inputs: [{ name: 'json', label: 'کد JSON', type: 'textarea', rows: 7, dir: 'ltr', required: true }],
    execute(values) {
      const raw = String(values.json ?? '').trim();
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'کد JSON را وارد کنید.');
      const out = JSON.stringify(JSON.parse(raw));
      const before = new TextEncoder().encode(raw).length;
      const after = new TextEncoder().encode(out).length;
      return {
        kind: 'composite',
        stats: [
          { label: 'حجم اولیه', value: formatBytes(before) },
          { label: 'حجم فشرده', value: formatBytes(after), accent: true },
          { label: 'صرفه‌جویی', value: `${formatFaNumber(before > 0 ? Math.max(0, ((before - after) / before) * 100) : 0, 1)}٪` },
        ],
        text: out,
        copyText: out,
      };
    },
  },
  'json-beautifier': {
    id: 'json-beautifier',
    inputs: [{ name: 'json', label: 'کد JSON', type: 'textarea', rows: 7, dir: 'ltr', required: true }],
    execute(values) {
      const raw = String(values.json ?? '').trim();
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'کد JSON را وارد کنید.');
      const out = JSON.stringify(sortJsonKeys(JSON.parse(raw)), null, 2);
      return { kind: 'code', codeLanguage: 'json', text: out, copyText: out };
    },
  },
  'xml-formatter': {
    id: 'xml-formatter',
    inputs: [
      { name: 'xml', label: 'سند XML', type: 'textarea', rows: 7, dir: 'ltr', required: true },
      { name: 'indent', label: 'تورفتگی', type: 'select', defaultValue: '2', options: [{ value: '2', label: '۲ فاصله' }, { value: '4', label: '۴ فاصله' }] },
    ],
    execute(values) {
      const raw = String(values.xml ?? '').trim();
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'کد XML را وارد کنید.');
      const out = formatXmlString(raw, Number(values.indent) || 2);
      return { kind: 'code', codeLanguage: 'xml', text: out, copyText: out };
    },
  },
  'xml-validator': {
    id: 'xml-validator',
    inputs: [{ name: 'xml', label: 'سند XML', type: 'textarea', rows: 7, dir: 'ltr', required: true }],
    execute(values) {
      const raw = String(values.xml ?? '').trim();
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'کد XML خالی است.');
      const doc = new DOMParser().parseFromString(raw, 'application/xml');
      const err = doc.querySelector('parsererror');
      if (err) throw new AbzarakError('VALIDATION_ERROR', `XML نامعتبر است: ${err.textContent?.slice(0, 140) ?? ''}`);
      return {
        kind: 'stats',
        stats: [
          { label: 'وضعیت', value: 'سند XML معتبر است ✓', accent: true },
          { label: 'تگ ریشه', value: doc.documentElement.tagName },
          { label: 'تعداد المان‌ها', value: toPersianDigits(doc.getElementsByTagName('*').length) },
        ],
      };
    },
  },
  'base64-encoder': {
    id: 'base64-encoder',
    inputs: [
      { name: 'text', label: 'متن ورودی', type: 'textarea', rows: 5, required: true },
      { name: 'urlSafe', label: 'Base64URL ایمن برای لینک', type: 'checkbox', defaultValue: false },
    ],
    execute(values) {
      const raw = String(values.text ?? '');
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'متنی برای کدگذاری وارد کنید.');
      const out = utf8ToBase64(raw, Boolean(values.urlSafe));
      return { kind: 'code', codeLanguage: 'text', text: out, copyText: out };
    },
  },
  'base64-decoder': {
    id: 'base64-decoder',
    inputs: [{ name: 'encoded', label: 'رشته Base64', type: 'textarea', rows: 5, dir: 'ltr', required: true }],
    execute(values) {
      const raw = String(values.encoded ?? '').trim();
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'رشته Base64 را وارد کنید.');
      try { const out = base64ToUtf8(raw); return { kind: 'text', text: out, copyText: out }; }
      catch { throw new AbzarakError('VALIDATION_ERROR', 'رشته Base64 نامعتبر است.'); }
    },
  },
  'url-encoder': {
    id: 'url-encoder',
    inputs: [
      { name: 'text', label: 'متن یا نشانی', type: 'textarea', rows: 4, required: true },
      { name: 'mode', label: 'حالت', type: 'select', defaultValue: 'component', options: [{ value: 'component', label: 'encodeURIComponent' }, { value: 'uri', label: 'encodeURI' }] },
    ],
    execute(values) {
      const raw = String(values.text ?? '');
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'ورودی خالی است.');
      const out = values.mode === 'uri' ? encodeURI(raw) : encodeURIComponent(raw);
      return { kind: 'code', codeLanguage: 'text', text: out, copyText: out };
    },
  },
  'url-decoder': {
    id: 'url-decoder',
    inputs: [{ name: 'text', label: 'نشانی کدگذاری‌شده', type: 'textarea', rows: 4, dir: 'ltr', required: true }],
    execute(values) {
      const raw = String(values.text ?? '').trim();
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'ورودی خالی است.');
      try { const out = decodeURIComponent(raw.replace(/\+/g, ' ')); return { kind: 'text', text: out, copyText: out }; }
      catch { throw new AbzarakError('VALIDATION_ERROR', 'رشته URL نامعتبر است.'); }
    },
  },
  'html-entity-encoder': {
    id: 'html-entity-encoder',
    inputs: [{ name: 'text', label: 'متن یا کد HTML', type: 'textarea', rows: 5, dir: 'ltr', required: true }],
    execute(values) {
      const raw = String(values.text ?? '');
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'ورودی خالی است.');
      const out = raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      return { kind: 'code', codeLanguage: 'html', text: out, copyText: out };
    },
  },
  'html-entity-decoder': {
    id: 'html-entity-decoder',
    inputs: [{ name: 'text', label: 'رشته HTML Entity', type: 'textarea', rows: 5, dir: 'ltr', required: true }],
    execute(values) {
      const raw = String(values.text ?? '');
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'ورودی خالی است.');
      const out = new DOMParser().parseFromString(raw, 'text/html').documentElement.textContent ?? '';
      return { kind: 'text', text: out, copyText: out };
    },
  },
  'uuid-generator': {
    id: 'uuid-generator',
    inputs: [
      { name: 'count', label: 'تعداد UUID', type: 'number', defaultValue: 5, min: 1, max: 500 },
      { name: 'uppercase', label: 'حروف بزرگ', type: 'checkbox', defaultValue: false },
    ],
    execute(values) {
      const count = Math.min(500, Math.max(1, Number(values.count) || 5));
      const list = Array.from({ length: count }, () => {
        let id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : '';
        if (!id) {
          const b = new Uint8Array(16);
          crypto.getRandomValues(b);
          b[6] = (b[6] & 0x0f) | 0x40;
          b[8] = (b[8] & 0x3f) | 0x80;
          const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
          id = `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
        }
        return values.uppercase ? id.toUpperCase() : id;
      });
      const out = list.join('\n');
      return { kind: 'code', codeLanguage: 'text', text: out, copyText: out };
    },
  },
  'dev-password-generator': {
    id: 'dev-password-generator',
    inputs: [
      { name: 'length', label: 'طول', type: 'number', defaultValue: 24, min: 8, max: 128 },
      { name: 'count', label: 'تعداد', type: 'number', defaultValue: 5, min: 1, max: 50 },
      { name: 'upper', label: 'حروف بزرگ', type: 'checkbox', defaultValue: true },
      { name: 'lower', label: 'حروف کوچک', type: 'checkbox', defaultValue: true },
      { name: 'numbers', label: 'اعداد', type: 'checkbox', defaultValue: true },
      { name: 'symbols', label: 'نمادها', type: 'checkbox', defaultValue: true },
    ],
    execute(values) {
      const count = Math.min(50, Math.max(1, Number(values.count) || 5));
      const out = Array.from({ length: count }, () => generateSecurePassword({
        length: Number(values.length) || 24, upper: Boolean(values.upper), lower: Boolean(values.lower),
        numbers: Boolean(values.numbers), symbols: Boolean(values.symbols),
      })).join('\n');
      return { kind: 'code', codeLanguage: 'text', text: out, copyText: out };
    },
  },
  'regex-tester': {
    id: 'regex-tester',
    inputs: [
      { name: 'pattern', label: 'الگوی Regex', type: 'text', dir: 'ltr', required: true },
      { name: 'flags', label: 'پرچم‌ها', type: 'text', dir: 'ltr', defaultValue: 'gi' },
      { name: 'sample', label: 'متن آزمایشی', type: 'textarea', rows: 6, required: true },
    ],
    execute(values) {
      const pattern = String(values.pattern ?? '');
      const flags = String(values.flags ?? 'g').replace(/[^dgimsuvy]/g, '');
      const sample = String(values.sample ?? '');
      if (!pattern) throw new AbzarakError('VALIDATION_ERROR', 'الگوی Regex را وارد کنید.');
      if (sample.length > 200_000) throw new AbzarakError('VALIDATION_ERROR', 'طول متن آزمایشی بیش از سقف مجاز است.');
      let re: RegExp;
      try { re = new RegExp(pattern, flags.includes('g') ? flags : `${flags}g`); }
      catch (err) { throw new AbzarakError('VALIDATION_ERROR', `Regex نامعتبر: ${err instanceof Error ? err.message : ''}`); }
      const rows: (string | number)[][] = [];
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = re.exec(sample)) !== null && guard < 500) {
        guard++;
        rows.push([toPersianDigits(guard), m[0], toPersianDigits(m.index), m.slice(1).join(' | ') || '—']);
        if (m[0] === '') re.lastIndex++;
      }
      if (!rows.length) return { kind: 'text', text: 'هیچ تطابقی یافت نشد.' };
      return {
        kind: 'composite',
        stats: [{ label: 'تعداد تطابق‌ها', value: toPersianDigits(rows.length), accent: true }],
        table: { headers: ['ردیف', 'مقدار منطبق', 'اندیس', 'گروه‌ها'], rows },
        copyText: rows.map((r) => String(r[1])).join('\n'),
      };
    },
  },
  'jwt-decoder': {
    id: 'jwt-decoder',
    inputs: [{ name: 'token', label: 'توکن JWT', type: 'textarea', rows: 5, dir: 'ltr', required: true }],
    execute(values) {
      const parts = String(values.token ?? '').trim().split('.');
      if (parts.length !== 3) throw new AbzarakError('VALIDATION_ERROR', 'فرمت JWT معتبر نیست (باید ۳ بخش جداشده با نقطه باشد).');
      try {
        const header = JSON.parse(base64ToUtf8(parts[0]));
        const payload = JSON.parse(base64ToUtf8(parts[1]));
        const exp = typeof payload.exp === 'number' ? new Date(payload.exp * 1000) : null;
        const formatted = JSON.stringify({ header, payload }, null, 2);
        return {
          kind: 'composite',
          stats: [
            { label: 'الگوریتم', value: String(header.alg ?? 'نامشخص'), accent: true },
            { label: 'نوع', value: String(header.typ ?? 'JWT') },
            { label: 'وضعیت انقضا', value: exp ? (exp.getTime() < Date.now() ? 'منقضی شده' : 'معتبر') : 'بدون exp' },
          ],
          text: formatted,
          copyText: formatted,
          note: 'رمزگشایی کاملاً محلی انجام شد؛ بررسی امضا نیازمند کلید سرور است.',
        };
      } catch { throw new AbzarakError('VALIDATION_ERROR', 'رمزگشایی ساختار JWT ناموفق بود.'); }
    },
  },
  'dev-timestamp-converter': {
    id: 'dev-timestamp-converter',
    inputs: [{ name: 'input', label: 'Timestamp یا ISO (خالی = اکنون)', type: 'text', dir: 'ltr' }],
    execute(values) {
      const raw = String(values.input ?? '').trim();
      const date = !raw ? new Date() : /^-?\d+$/.test(raw) ? new Date(Math.abs(Number(raw)) > 1e11 ? Number(raw) : Number(raw) * 1000) : new Date(raw);
      if (Number.isNaN(date.getTime())) throw new AbzarakError('VALIDATION_ERROR', 'مقدار زمان معتبر نیست.');
      const j = jalaali.toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
      const sec = Math.floor(date.getTime() / 1000);
      return {
        kind: 'stats',
        stats: [
          { label: 'Unix (ثانیه)', value: String(sec), accent: true },
          { label: 'Unix (میلی‌ثانیه)', value: String(date.getTime()) },
          { label: 'شمسی', value: `${toPersianDigits(j.jy)}/${toPersianDigits(String(j.jm).padStart(2, '0'))}/${toPersianDigits(String(j.jd).padStart(2, '0'))}`, accent: true },
          { label: 'ISO 8601', value: date.toISOString() },
        ],
        copyText: `${sec} | ${date.toISOString()}`,
      };
    },
  },
  'hash-generator': {
    id: 'hash-generator',
    inputs: [{ name: 'text', label: 'متن ورودی', type: 'textarea', rows: 5, required: true }],
    async execute(values) {
      const text = String(values.text ?? '');
      if (!text) throw new AbzarakError('VALIDATION_ERROR', 'متنی برای محاسبه هش وارد کنید.');
      const data = new TextEncoder().encode(text);
      const algos = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;
      const rows: (string | number)[][] = [];
      for (const a of algos) {
        const d = await crypto.subtle.digest(a, data);
        rows.push([a, Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('')]);
      }
      return { kind: 'table', table: { headers: ['الگوریتم', 'Hash (Hex)'], rows }, copyText: rows.map(([a, h]) => `${a}: ${h}`).join('\n') };
    },
  },
  'html-formatter': {
    id: 'html-formatter',
    inputs: [{ name: 'html', label: 'کد HTML', type: 'textarea', rows: 7, dir: 'ltr', required: true }],
    execute(values) {
      const raw = String(values.html ?? '').trim();
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'کد HTML را وارد کنید.');
      const tokens = raw.replace(/>\s*</g, '>\n<').split('\n');
      const voidTags = /^<(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)\b/i;
      let pad = 0;
      const out = tokens.map((line) => {
        const t = line.trim();
        if (/^<\//.test(t)) pad = Math.max(0, pad - 1);
        const formatted = '  '.repeat(pad) + t;
        if (/^<[^/!][^>]*>$/.test(t) && !/\/>$/.test(t) && !voidTags.test(t) && !/<\/[^>]+>$/.test(t)) pad++;
        return formatted;
      }).join('\n');
      return { kind: 'code', codeLanguage: 'html', text: out, copyText: out };
    },
  },
  'css-formatter': {
    id: 'css-formatter',
    inputs: [
      { name: 'css', label: 'کد CSS', type: 'textarea', rows: 7, dir: 'ltr', required: true },
      { name: 'mode', label: 'عملیات', type: 'select', defaultValue: 'beautify', options: [{ value: 'beautify', label: 'زیباسازی' }, { value: 'minify', label: 'فشرده‌سازی' }] },
    ],
    execute(values) {
      const raw = String(values.css ?? '').trim();
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'کد CSS را وارد کنید.');
      const out = values.mode === 'minify'
        ? raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,])\s*/g, '$1').replace(/;}/g, '}').trim()
        : raw.replace(/\s+/g, ' ').replace(/\s*\{\s*/g, ' {\n  ').replace(/;\s*/g, ';\n  ').replace(/\s*\}\s*/g, '\n}\n\n').replace(/\n  \n\}/g, '\n}').trim();
      return { kind: 'code', codeLanguage: 'css', text: out, copyText: out };
    },
  },
  'js-formatter': {
    id: 'js-formatter',
    inputs: [{ name: 'js', label: 'کد JavaScript', type: 'textarea', rows: 7, dir: 'ltr', required: true }],
    execute(values) {
      const raw = String(values.js ?? '').trim();
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'کد JavaScript را وارد کنید.');
      const normalized = raw.replace(/\r\n/g, '\n').replace(/\{\s*/g, '{\n').replace(/;\s*/g, ';\n').replace(/\s*\}/g, '\n}');
      let pad = 0;
      const out = normalized.split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
        if (line.startsWith('}')) pad = Math.max(0, pad - 1);
        const res = '  '.repeat(pad) + line;
        if (line.endsWith('{')) pad++;
        return res;
      }).join('\n');
      return { kind: 'code', codeLanguage: 'javascript', text: out, copyText: out };
    },
  },
  'dev-color-converter': {
    id: 'dev-color-converter',
    inputs: [{ name: 'hex', label: 'کد HEX', type: 'text', dir: 'ltr', defaultValue: '#6D5DFC', required: true }],
    execute(values) {
      const { r, g, b, hex } = hexToRgbValues(String(values.hex ?? ''));
      const hsl = rgbToHslValues(r, g, b);
      const rgbStr = `rgb(${r}, ${g}, ${b})`;
      const hslStr = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
      const cssVars = `--color-hex: ${hex};\n--color-rgb: ${r}, ${g}, ${b};\n--color-hsl: ${hsl.h} ${hsl.s}% ${hsl.l}%;`;
      return { kind: 'composite', colors: [{ hex, rgb: rgbStr, label: hslStr }], text: cssVars, copyText: `${hex} | ${rgbStr} | ${hslStr}` };
    },
  },
  'lorem-ipsum': {
    id: 'lorem-ipsum',
    inputs: [
      { name: 'lang', label: 'زبان', type: 'select', defaultValue: 'fa', options: [{ value: 'fa', label: 'فارسی' }, { value: 'en', label: 'انگلیسی' }] },
      { name: 'paragraphs', label: 'تعداد پاراگراف', type: 'number', defaultValue: 3, min: 1, max: 20 },
    ],
    execute(values) {
      const n = Math.min(20, Math.max(1, Number(values.paragraphs) || 3));
      const pool = values.lang === 'en' ? EN_LOREM : FA_LOREM;
      const out = Array.from({ length: n }, (_, i) => pool[i % pool.length]).join('\n\n');
      return { kind: 'text', text: out, copyText: out };
    },
  },
  'dev-qr-generator': {
    id: 'dev-qr-generator',
    inputs: [
      { name: 'content', label: 'محتوا یا لینک', type: 'textarea', rows: 3, dir: 'ltr', required: true },
      { name: 'size', label: 'ابعاد (پیکسل)', type: 'number', defaultValue: 320, min: 128, max: 1024 },
      { name: 'ecc', label: 'سطح تصحیح خطا', type: 'select', defaultValue: 'M', options: [{ value: 'L', label: 'L' }, { value: 'M', label: 'M' }, { value: 'Q', label: 'Q' }, { value: 'H', label: 'H' }] },
    ],
    async execute(values, ctx) {
      const content = String(values.content ?? '').trim();
      if (!content) throw new AbzarakError('VALIDATION_ERROR', 'متن یا نشانی QR را وارد کنید.');
      const dataUrl = await QRCode.toDataURL(content, { width: Math.min(1024, Math.max(128, Number(values.size) || 320)), margin: 2, errorCorrectionLevel: (values.ecc as 'L' | 'M' | 'Q' | 'H') || 'M' });
      const blob = await (await fetch(dataUrl)).blob();
      return { kind: 'image', imageUrl: ctx.registerObjectUrl(URL.createObjectURL(blob)), downloads: [{ blob, filename: 'abzarak-qr.png', label: 'دانلود PNG' }], copyText: content };
    },
  },
};
