import type { ToolImplementation } from '../../types/tool';
import { AbzarakError } from '../../errors/errorHandler';
import { formatFaNumber, toEnglishDigits } from '../../i18n/fa';

interface UnitSpec { id: string; label: string; toBase: number; }

function makeLinearUnitTool(id: string, units: UnitSpec[]): ToolImplementation {
  return {
    id,
    inputs: [
      { name: 'value', label: 'مقدار', type: 'number', required: true, defaultValue: 1 },
      { name: 'from', label: 'واحد مبدأ', type: 'select', defaultValue: units[0].id, options: units.map((u) => ({ value: u.id, label: u.label })) },
    ],
    execute(values) {
      const val = Number(toEnglishDigits(String(values.value ?? '')));
      if (!Number.isFinite(val)) throw new AbzarakError('VALIDATION_ERROR', 'مقدار عددی معتبر نیست.');
      const from = units.find((u) => u.id === values.from) ?? units[0];
      const base = val * from.toBase;
      return {
        kind: 'table',
        table: { headers: ['واحد', 'مقدار معادل'], rows: units.map((u) => [u.label, formatFaNumber(base / u.toBase, 6)]) },
        copyText: units.map((u) => `${u.label}: ${Number((base / u.toBase).toFixed(6))}`).join('\n'),
      };
    },
  };
}

export function parseCsvRfc4180(input: string, delimiter = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], field = '', inQuotes = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i], next = input[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') { field += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else field += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === delimiter) { row.push(field); field = ''; }
      else if (ch === '\r' && next === '\n') { row.push(field); rows.push(row); row = []; field = ''; i++; }
      else if (ch === '\n' || ch === '\r') { row.push(field); rows.push(row); row = []; field = ''; }
      else field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim().length > 0));
}

export const CONVERT_TOOLS: Record<string, ToolImplementation> = {
  'unit-length': makeLinearUnitTool('unit-length', [
    { id: 'm', label: 'متر (m)', toBase: 1 }, { id: 'cm', label: 'سانتی‌متر (cm)', toBase: 0.01 },
    { id: 'mm', label: 'میلی‌متر (mm)', toBase: 0.001 }, { id: 'km', label: 'کیلومتر (km)', toBase: 1000 },
    { id: 'in', label: 'اینچ (in)', toBase: 0.0254 }, { id: 'ft', label: 'فوت (ft)', toBase: 0.3048 },
    { id: 'yd', label: 'یارد (yd)', toBase: 0.9144 }, { id: 'mi', label: 'مایل (mi)', toBase: 1609.344 },
  ]),
  'unit-weight': makeLinearUnitTool('unit-weight', [
    { id: 'kg', label: 'کیلوگرم (kg)', toBase: 1 }, { id: 'g', label: 'گرم (g)', toBase: 0.001 },
    { id: 'mg', label: 'میلی‌گرم (mg)', toBase: 0.000001 }, { id: 't', label: 'تُن (t)', toBase: 1000 },
    { id: 'lb', label: 'پوند (lb)', toBase: 0.45359237 }, { id: 'oz', label: 'اونس (oz)', toBase: 0.028349523125 },
    { id: 'mesghal', label: 'مثقال', toBase: 0.004608 },
  ]),
  'unit-temperature': {
    id: 'unit-temperature',
    inputs: [
      { name: 'value', label: 'دما', type: 'number', required: true, defaultValue: 25 },
      { name: 'from', label: 'مقیاس', type: 'select', defaultValue: 'c', options: [{ value: 'c', label: 'سلسیوس (°C)' }, { value: 'f', label: 'فارنهایت (°F)' }, { value: 'k', label: 'کلوین (K)' }] },
    ],
    execute(values) {
      const v = Number(toEnglishDigits(String(values.value ?? '')));
      if (!Number.isFinite(v)) throw new AbzarakError('VALIDATION_ERROR', 'مقدار دما معتبر نیست.');
      const c = values.from === 'f' ? ((v - 32) * 5) / 9 : values.from === 'k' ? v - 273.15 : v;
      const f = (c * 9) / 5 + 32, k = c + 273.15;
      return { kind: 'stats', stats: [{ label: 'سلسیوس', value: `${formatFaNumber(c, 2)} °C`, accent: true }, { label: 'فارنهایت', value: `${formatFaNumber(f, 2)} °F` }, { label: 'کلوین', value: `${formatFaNumber(k, 2)} K` }], copyText: `${c.toFixed(2)}°C | ${f.toFixed(2)}°F | ${k.toFixed(2)}K` };
    },
  },
  'unit-volume': makeLinearUnitTool('unit-volume', [
    { id: 'l', label: 'لیتر (L)', toBase: 1 }, { id: 'ml', label: 'میلی‌لیتر (mL)', toBase: 0.001 },
    { id: 'm3', label: 'متر مکعب (m³)', toBase: 1000 }, { id: 'gal', label: 'گالن (gal)', toBase: 3.785411784 },
    { id: 'cup', label: 'پیمانه', toBase: 0.24 }, { id: 'tbsp', label: 'قاشق غذاخوری', toBase: 0.015 },
  ]),
  'unit-area': makeLinearUnitTool('unit-area', [
    { id: 'm2', label: 'متر مربع (m²)', toBase: 1 }, { id: 'cm2', label: 'سانتی‌متر مربع', toBase: 0.0001 },
    { id: 'km2', label: 'کیلومتر مربع', toBase: 1_000_000 }, { id: 'ha', label: 'هکتار', toBase: 10_000 },
    { id: 'ft2', label: 'فوت مربع', toBase: 0.09290304 }, { id: 'acre', label: 'جریب / Acre', toBase: 4046.8564224 },
  ]),
  'unit-speed': makeLinearUnitTool('unit-speed', [
    { id: 'kmh', label: 'کیلومتر بر ساعت', toBase: 1 / 3.6 }, { id: 'ms', label: 'متر بر ثانیه', toBase: 1 },
    { id: 'mph', label: 'مایل بر ساعت', toBase: 0.44704 }, { id: 'knot', label: 'گره دریایی', toBase: 0.514444444 },
  ]),
  'unit-time': makeLinearUnitTool('unit-time', [
    { id: 'h', label: 'ساعت', toBase: 3600 }, { id: 'ms', label: 'میلی‌ثانیه', toBase: 0.001 },
    { id: 's', label: 'ثانیه', toBase: 1 }, { id: 'min', label: 'دقیقه', toBase: 60 },
    { id: 'd', label: 'روز', toBase: 86400 }, { id: 'wk', label: 'هفته', toBase: 604800 }, { id: 'yr', label: 'سال', toBase: 31_536_000 },
  ]),
  'unit-digital-data': makeLinearUnitTool('unit-digital-data', [
    { id: 'mb', label: 'مگابایت (MiB)', toBase: 1024 * 1024 }, { id: 'bit', label: 'بیت', toBase: 0.125 },
    { id: 'b', label: 'بایت', toBase: 1 }, { id: 'kb', label: 'کیلوبایت (KiB)', toBase: 1024 },
    { id: 'gb', label: 'گیگابایت (GiB)', toBase: 1024 ** 3 }, { id: 'tb', label: 'ترابایت (TiB)', toBase: 1024 ** 4 },
  ]),
  'csv-to-json': {
    id: 'csv-to-json',
    inputs: [
      { name: 'csv', label: 'داده CSV', type: 'textarea', rows: 7, dir: 'ltr', required: true },
      { name: 'delimiter', label: 'جداکننده', type: 'select', defaultValue: ',', options: [{ value: ',', label: 'ویرگول' }, { value: ';', label: 'سمیکالن' }, { value: '\t', label: 'Tab' }] },
    ],
    execute(values) {
      const raw = String(values.csv ?? '').trim();
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'متن CSV خالی است.');
      const rows = parseCsvRfc4180(raw, String(values.delimiter || ','));
      if (rows.length < 2) throw new AbzarakError('VALIDATION_ERROR', 'حداقل یک سطر عنوان و یک سطر داده نیاز است.');
      const headers = rows[0].map((h, i) => h.trim() || `col_${i + 1}`);
      const objs = rows.slice(1).map((r) => Object.fromEntries(headers.map((h, idx) => [h, r[idx] ?? ''])));
      const out = JSON.stringify(objs, null, 2);
      return { kind: 'code', codeLanguage: 'json', text: out, copyText: out };
    },
  },
  'json-to-csv': {
    id: 'json-to-csv',
    inputs: [{ name: 'json', label: 'آرایه JSON', type: 'textarea', rows: 7, dir: 'ltr', required: true }],
    execute(values) {
      const parsed = JSON.parse(String(values.json ?? '').trim());
      if (!Array.isArray(parsed) || !parsed.length || typeof parsed[0] !== 'object' || parsed[0] === null) {
        throw new AbzarakError('VALIDATION_ERROR', 'ورودی باید آرایه غیرخالی از اشیای JSON باشد.');
      }
      const headers = Array.from(new Set(parsed.flatMap((r) => (r && typeof r === 'object' ? Object.keys(r) : []))));
      const esc = (v: unknown) => {
        const s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
        return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      const csv = [headers.map(esc).join(','), ...parsed.map((r) => headers.map((h) => esc((r as Record<string, unknown>)[h])).join(','))].join('\n');
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
      return { kind: 'composite', text: csv, copyText: csv, downloads: [{ blob, filename: 'abzarak-data.csv', label: 'دانلود فایل CSV' }] };
    },
  },
  'text-to-html': {
    id: 'text-to-html',
    inputs: [{ name: 'text', label: 'متن ساده', type: 'textarea', rows: 6, required: true }],
    execute(values) {
      const raw = String(values.text ?? '').trim();
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'متن خالی است.');
      const esc = raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const out = esc.split(/\n\s*\n/).map((p) => `<p>${p.trim().replace(/\n/g, '<br />')}</p>`).join('\n');
      return { kind: 'code', codeLanguage: 'html', text: out, copyText: out };
    },
  },
  'html-to-text': {
    id: 'html-to-text',
    inputs: [{ name: 'html', label: 'کد HTML', type: 'textarea', rows: 6, dir: 'ltr', required: true }],
    execute(values) {
      const raw = String(values.html ?? '').trim();
      if (!raw) throw new AbzarakError('VALIDATION_ERROR', 'کد HTML خالی است.');
      const doc = new DOMParser().parseFromString(raw, 'text/html');
      doc.querySelectorAll('script, style, noscript').forEach((el) => el.remove());
      const out = (doc.body.textContent ?? '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
      return { kind: 'text', text: out, copyText: out };
    },
  },
};
