import type { DiffLine, ToolImplementation } from '../../types/tool';
import { formatFaNumber, toPersianDigits } from '../../i18n/fa';
import { AbzarakError } from '../../errors/errorHandler';

const STOP_WORDS = new Set([
  'و', 'در', 'به', 'از', 'که', 'این', 'است', 'را', 'با', 'های', 'برای', 'آن', 'یک',
  'شود', 'شده', 'خود', 'ها', 'می', 'تا', 'کند', 'بر', 'بود', 'گفت', 'نیز', 'اما',
  'یا', 'اگر', 'هم', 'هر', 'دارد', 'دارند', 'باید', 'نیست', 'هست', 'ما', 'شما', 'آنها',
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'are', 'was', 'were', 'have',
  'has', 'not', 'but', 'you', 'your', 'can', 'will', 'all', 'its', 'into', 'about',
]);

const FA_TO_LATIN: Record<string, string> = {
  ا: 'a', آ: 'a', ب: 'b', پ: 'p', ت: 't', ث: 's', ج: 'j', چ: 'ch', ح: 'h', خ: 'kh',
  د: 'd', ذ: 'z', ر: 'r', ز: 'z', ژ: 'zh', س: 's', ش: 'sh', ص: 's', ض: 'z', ط: 't',
  ظ: 'z', ع: 'a', غ: 'gh', ف: 'f', ق: 'gh', ک: 'k', گ: 'g', ل: 'l', م: 'm', ن: 'n',
  و: 'v', ه: 'h', ی: 'y', ئ: 'y', ة: 'h',
};

function requireText(val: unknown, label = 'متن ورودی'): string {
  const s = String(val ?? '');
  if (!s.trim()) throw new AbzarakError('VALIDATION_ERROR', `لطفاً ${label} را وارد کنید.`);
  return s;
}

export function computeLineDiff(oldText: string, newText: string): DiffLine[] {
  const a = oldText.split(/\r?\n/);
  const b = newText.split(/\r?\n/);
  if (a.length * b.length > 250_000) {
    const max = Math.max(a.length, b.length);
    const lines: DiffLine[] = [];
    for (let i = 0; i < max; i++) {
      if (a[i] === b[i]) lines.push({ type: 'same', text: a[i] ?? '', lineNumber: i + 1 });
      else {
        if (i < a.length) lines.push({ type: 'removed', text: a[i], lineNumber: i + 1 });
        if (i < b.length) lines.push({ type: 'added', text: b[i], lineNumber: i + 1 });
      }
    }
    return lines;
  }
  const m = a.length;
  const n = b.length;
  const dp: Uint32Array[] = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const result: DiffLine[] = [];
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) { result.push({ type: 'same', text: a[i], lineNumber: i + 1 }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { result.push({ type: 'removed', text: a[i], lineNumber: i + 1 }); i++; }
    else { result.push({ type: 'added', text: b[j], lineNumber: j + 1 }); j++; }
  }
  while (i < m) result.push({ type: 'removed', text: a[i], lineNumber: ++i });
  while (j < n) result.push({ type: 'added', text: b[j], lineNumber: ++j });
  return result;
}

export function fixPersianZwnj(text: string): string {
  return text
    // JavaScript's \\b is ASCII-oriented and does not recognize Persian
    // letters as word characters, so use explicit Persian-letter boundaries.
    .replace(/(^|[^\\u0600-\\u06FF])(ن?می)\\s+([\\u0600-\\u06FF]{2,})/g, '$1$2\\u200c$3')
    .replace(/([\\u0600-\\u06FF]{2,})\\s+(ها|های|هایی|هایم|هایت|هایش|تر|ترین)(?![\\u0600-\\u06FF])/g, '$1\\u200c$2')
    .replace(/\\u200c{2,}/g, '\\u200c');
}

export const TEXT_TOOLS: Record<string, ToolImplementation> = {
  'word-counter': {
    id: 'word-counter',
    inputs: [{ name: 'text', label: 'متن ورودی', type: 'textarea', rows: 7, placeholder: 'متن فارسی یا انگلیسی خود را اینجا بنویسید...', required: true }],
    execute(values) {
      const text = requireText(values.text);
      const words = text.trim().split(/\s+/).filter(Boolean);
      const sentences = text.split(/[.!?؟؛\n]+/).map((s) => s.trim()).filter(Boolean);
      const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
      const readingMinutes = Math.max(1, Math.ceil(words.length / 200));
      const uniqueWords = new Set(words.map((w) => w.toLowerCase())).size;
      return {
        kind: 'stats',
        stats: [
          { label: 'تعداد کلمات', value: toPersianDigits(words.length), accent: true },
          { label: 'کلمات یکتا', value: toPersianDigits(uniqueWords) },
          { label: 'تعداد جملات', value: toPersianDigits(sentences.length) },
          { label: 'تعداد پاراگراف‌ها', value: toPersianDigits(paragraphs.length) },
          { label: 'نویسه‌ها (با فاصله)', value: toPersianDigits(text.length) },
          { label: 'زمان مطالعه تقریبی', value: `${toPersianDigits(readingMinutes)} دقیقه` },
        ],
        copyText: `کلمات: ${words.length} | جملات: ${sentences.length} | پاراگراف‌ها: ${paragraphs.length}`,
      };
    },
  },
  'char-counter': {
    id: 'char-counter',
    inputs: [{ name: 'text', label: 'متن ورودی', type: 'textarea', rows: 6, required: true }],
    execute(values) {
      const text = String(values.text ?? '');
      if (!text.length) throw new AbzarakError('VALIDATION_ERROR', 'متنی برای شمارش وارد نشده است.');
      const noSpace = text.replace(/\s/g, '').length;
      const letters = (text.match(/[\p{L}]/gu) ?? []).length;
      const digits = (text.match(/[0-9۰-۹٠-٩]/g) ?? []).length;
      const spaces = (text.match(/\s/g) ?? []).length;
      const utf8Bytes = new TextEncoder().encode(text).length;
      return {
        kind: 'stats',
        stats: [
          { label: 'کل نویسه‌ها', value: toPersianDigits(text.length), accent: true },
          { label: 'بدون فاصله', value: toPersianDigits(noSpace), accent: true },
          { label: 'تعداد حروف', value: toPersianDigits(letters) },
          { label: 'تعداد ارقام', value: toPersianDigits(digits) },
          { label: 'فاصله‌ها و خطوط جدید', value: toPersianDigits(spaces) },
          { label: 'حجم UTF-8', value: `${toPersianDigits(utf8Bytes)} بایت` },
        ],
        copyText: `کل: ${text.length} | بدون فاصله: ${noSpace} | UTF-8: ${utf8Bytes}B`,
      };
    },
  },
  'line-counter': {
    id: 'line-counter',
    inputs: [{ name: 'text', label: 'متن چندخطی', type: 'textarea', rows: 7, required: true }],
    execute(values) {
      const text = String(values.text ?? '');
      if (!text.length) throw new AbzarakError('VALIDATION_ERROR', 'متن ورودی خالی است.');
      const lines = text.split(/\r?\n/);
      const nonEmpty = lines.filter((l) => l.trim().length > 0);
      const longest = lines.reduce((m, l) => Math.max(m, l.length), 0);
      return {
        kind: 'stats',
        stats: [
          { label: 'تعداد کل خطوط', value: toPersianDigits(lines.length), accent: true },
          { label: 'خطوط غیرخالی', value: toPersianDigits(nonEmpty.length) },
          { label: 'خطوط خالی', value: toPersianDigits(lines.length - nonEmpty.length) },
          { label: 'طول بلندترین خط', value: `${toPersianDigits(longest)} نویسه` },
        ],
        copyText: `کل خطوط: ${lines.length} | غیرخالی: ${nonEmpty.length}`,
      };
    },
  },
  'remove-extra-spaces': {
    id: 'remove-extra-spaces',
    inputs: [
      { name: 'text', label: 'متن ورودی', type: 'textarea', rows: 6, required: true },
      { name: 'keepLines', label: 'حفظ شکست خطوط', type: 'checkbox', defaultValue: true },
    ],
    execute(values) {
      const text = requireText(values.text);
      const out = values.keepLines
        ? text.split(/\r?\n/).map((l) => l.replace(/[ \t]+/g, ' ').trim()).join('\n')
        : text.replace(/\s+/g, ' ').trim();
      return { kind: 'text', text: out, copyText: out };
    },
  },
  'remove-empty-lines': {
    id: 'remove-empty-lines',
    inputs: [
      { name: 'text', label: 'متن ورودی', type: 'textarea', rows: 7, required: true },
      { name: 'trimLines', label: 'حذف فاصله ابتدا و انتهای خطوط', type: 'checkbox', defaultValue: false },
    ],
    execute(values) {
      const text = requireText(values.text);
      const out = text.split(/\r?\n/).filter((l) => l.trim().length > 0).map((l) => (values.trimLines ? l.trim() : l)).join('\n');
      return { kind: 'text', text: out, copyText: out };
    },
  },
  'remove-duplicate-lines': {
    id: 'remove-duplicate-lines',
    inputs: [
      { name: 'text', label: 'فهرست خطوط', type: 'textarea', rows: 7, required: true },
      { name: 'caseSensitive', label: 'حساس به بزرگی و کوچکی حروف', type: 'checkbox', defaultValue: false },
      { name: 'ignoreEmpty', label: 'نادیده‌گرفتن خطوط خالی', type: 'checkbox', defaultValue: true },
    ],
    execute(values) {
      const text = requireText(values.text);
      const seen = new Set<string>();
      const out: string[] = [];
      let removed = 0;
      for (const raw of text.split(/\r?\n/)) {
        const t = raw.trim();
        if (values.ignoreEmpty && !t) continue;
        const key = values.caseSensitive ? t : t.toLowerCase();
        if (seen.has(key)) removed++;
        else { seen.add(key); out.push(raw); }
      }
      const joined = out.join('\n');
      return {
        kind: 'composite',
        stats: [
          { label: 'خطوط یکتا', value: toPersianDigits(out.length), accent: true },
          { label: 'خطوط تکراری حذف‌شده', value: toPersianDigits(removed) },
        ],
        text: joined,
        copyText: joined,
      };
    },
  },
  'sort-lines': {
    id: 'sort-lines',
    inputs: [
      { name: 'text', label: 'خطوط ورودی', type: 'textarea', rows: 7, required: true },
      { name: 'mode', label: 'نوع مرتب‌سازی', type: 'select', defaultValue: 'asc', options: [
        { value: 'asc', label: 'الفبایی صعودی' }, { value: 'desc', label: 'الفبایی نزولی' },
        { value: 'len-asc', label: 'کوتاه‌ترین به بلندترین' }, { value: 'len-desc', label: 'بلندترین به کوتاه‌ترین' },
        { value: 'shuffle', label: 'ترتیب تصادفی' },
      ] },
    ],
    execute(values) {
      const lines = requireText(values.text).split(/\r?\n/).filter((l) => l.trim().length > 0);
      const mode = String(values.mode ?? 'asc');
      if (mode === 'asc') lines.sort((a, b) => a.localeCompare(b, 'fa'));
      else if (mode === 'desc') lines.sort((a, b) => b.localeCompare(a, 'fa'));
      else if (mode === 'len-asc') lines.sort((a, b) => a.length - b.length);
      else if (mode === 'len-desc') lines.sort((a, b) => b.length - a.length);
      else for (let i = lines.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [lines[i], lines[j]] = [lines[j], lines[i]]; }
      const out = lines.join('\n');
      return { kind: 'text', text: out, copyText: out };
    },
  },
  'reverse-text': {
    id: 'reverse-text',
    inputs: [
      { name: 'text', label: 'متن ورودی', type: 'textarea', rows: 6, required: true },
      { name: 'mode', label: 'حالت', type: 'select', defaultValue: 'chars', options: [
        { value: 'chars', label: 'معکوس نویسه‌ها' }, { value: 'words', label: 'معکوس ترتیب کلمات' }, { value: 'lines', label: 'معکوس ترتیب خطوط' },
      ] },
    ],
    execute(values) {
      const text = requireText(values.text);
      const out = values.mode === 'words' ? text.trim().split(/\s+/).reverse().join(' ')
        : values.mode === 'lines' ? text.split(/\r?\n/).reverse().join('\n')
        : Array.from(text).reverse().join('');
      return { kind: 'text', text: out, copyText: out };
    },
  },
  'case-converter': {
    id: 'case-converter',
    inputs: [
      { name: 'text', label: 'متن انگلیسی', type: 'textarea', rows: 5, dir: 'ltr', required: true },
      { name: 'style', label: 'سبک تبدیل', type: 'select', defaultValue: 'upper', options: [
        { value: 'upper', label: 'UPPERCASE' }, { value: 'lower', label: 'lowercase' },
        { value: 'sentence', label: 'Sentence case' }, { value: 'camel', label: 'camelCase' },
        { value: 'pascal', label: 'PascalCase' }, { value: 'snake', label: 'snake_case' }, { value: 'kebab', label: 'kebab-case' },
      ] },
    ],
    execute(values) {
      const text = requireText(values.text);
      const words = text.replace(/([a-z])([A-Z])/g, '$1 $2').split(/[^a-zA-Z0-9]+/).filter(Boolean);
      let out = text;
      switch (values.style) {
        case 'upper': out = text.toUpperCase(); break;
        case 'lower': out = text.toLowerCase(); break;
        case 'sentence': out = text.toLowerCase().replace(/(^|[.!?]\s+)([a-z])/g, (_, p, c) => p + c.toUpperCase()); break;
        case 'camel': out = words.map((w, i) => i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()).join(''); break;
        case 'pascal': out = words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(''); break;
        case 'snake': out = words.map((w) => w.toLowerCase()).join('_'); break;
        case 'kebab': out = words.map((w) => w.toLowerCase()).join('-'); break;
      }
      return { kind: 'text', text: out, copyText: out };
    },
  },
  'title-case': {
    id: 'title-case',
    inputs: [{ name: 'text', label: 'عنوان انگلیسی', type: 'textarea', rows: 4, dir: 'ltr', required: true }],
    execute(values) {
      const minor = new Set(['a', 'an', 'the', 'and', 'but', 'or', 'for', 'nor', 'on', 'at', 'to', 'by', 'in', 'of']);
      const words = requireText(values.text).trim().split(/\s+/);
      const out = words.map((w, idx) => {
        const low = w.toLowerCase();
        return idx !== 0 && idx !== words.length - 1 && minor.has(low) ? low : low.charAt(0).toUpperCase() + low.slice(1);
      }).join(' ');
      return { kind: 'text', text: out, copyText: out };
    },
  },
  'text-compare': {
    id: 'text-compare',
    inputs: [
      { name: 'textA', label: 'متن اول', type: 'textarea', rows: 5, required: true },
      { name: 'textB', label: 'متن دوم', type: 'textarea', rows: 5, required: true },
    ],
    execute(values) {
      const a = requireText(values.textA, 'متن اول');
      const b = requireText(values.textB, 'متن دوم');
      const diff = computeLineDiff(a, b);
      const same = diff.filter((d) => d.type === 'same').length;
      const added = diff.filter((d) => d.type === 'added').length;
      const removed = diff.filter((d) => d.type === 'removed').length;
      const similarity = Math.round((same / Math.max(1, same + Math.max(added, removed))) * 100);
      return {
        kind: 'composite',
        stats: [
          { label: 'وضعیت', value: a === b ? 'کاملاً یکسان' : 'دارای تفاوت', accent: true },
          { label: 'درصد شباهت', value: `${toPersianDigits(similarity)}٪`, accent: true },
          { label: 'خطوط یکسان', value: toPersianDigits(same) },
          { label: 'افزوده‌شده', value: toPersianDigits(added) },
          { label: 'حذف‌شده', value: toPersianDigits(removed) },
        ],
        diff,
        copyText: `شباهت: ${similarity}% | یکسان: ${same} | افزوده: ${added} | حذف: ${removed}`,
      };
    },
  },
  'text-diff': {
    id: 'text-diff',
    inputs: [
      { name: 'oldText', label: 'نسخه قبلی', type: 'textarea', rows: 6, required: true },
      { name: 'newText', label: 'نسخه جدید', type: 'textarea', rows: 6, required: true },
    ],
    execute(values) {
      const oldT = String(values.oldText ?? '');
      const newT = String(values.newText ?? '');
      if (!oldT && !newT) throw new AbzarakError('VALIDATION_ERROR', 'حداقل یکی از دو متن را وارد کنید.');
      const diff = computeLineDiff(oldT, newT);
      const copyText = diff.map((l) => (l.type === 'added' ? `+ ${l.text}` : l.type === 'removed' ? `- ${l.text}` : `  ${l.text}`)).join('\n');
      return { kind: 'diff', diff, copyText };
    },
  },
  'keyword-extractor': {
    id: 'keyword-extractor',
    inputs: [
      { name: 'text', label: 'متن مقاله', type: 'textarea', rows: 7, required: true },
      { name: 'limit', label: 'حداکثر کلیدواژه', type: 'number', defaultValue: 12, min: 3, max: 50 },
    ],
    execute(values) {
      const tokens = requireText(values.text).toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').match(/[\p{L}]{3,}/gu) ?? [];
      const counts = new Map<string, number>();
      for (const tok of tokens) { if (!STOP_WORDS.has(tok)) counts.set(tok, (counts.get(tok) ?? 0) + 1); }
      const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, Math.min(50, Math.max(3, Number(values.limit) || 12)));
      if (!sorted.length) throw new AbzarakError('VALIDATION_ERROR', 'کلیدواژه معناداری یافت نشد.');
      const total = tokens.length || 1;
      return {
        kind: 'table',
        table: {
          headers: ['رتبه', 'کلیدواژه', 'تکرار', 'چگالی'],
          rows: sorted.map(([w, c], idx) => [toPersianDigits(idx + 1), w, toPersianDigits(c), `${formatFaNumber((c / total) * 100, 1)}٪`]),
        },
        copyText: sorted.map(([w]) => w).join('، '),
      };
    },
  },
  'word-frequency': {
    id: 'word-frequency',
    inputs: [{ name: 'text', label: 'متن ورودی', type: 'textarea', rows: 7, required: true }],
    execute(values) {
      const words = requireText(values.text).toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').match(/[\p{L}\p{N}\u200c]+/gu) ?? [];
      if (!words.length) throw new AbzarakError('VALIDATION_ERROR', 'واژه‌ای در متن یافت نشد.');
      const counts = new Map<string, number>();
      for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
      const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 100);
      return {
        kind: 'table',
        table: {
          headers: ['واژه', 'فراوانی', 'درصد'],
          rows: sorted.map(([w, c]) => [w, toPersianDigits(c), `${formatFaNumber((c / words.length) * 100, 2)}٪`]),
        },
        copyText: sorted.map(([w, c]) => `${w}: ${c}`).join('\n'),
      };
    },
  },
  'zwnj-converter': {
    id: 'zwnj-converter',
    inputs: [
      { name: 'text', label: 'متن فارسی', type: 'textarea', rows: 6, required: true },
      { name: 'mode', label: 'عملیات', type: 'select', defaultValue: 'fix', options: [
        { value: 'fix', label: 'اصلاح هوشمند نیم‌فاصله فارسی' },
        { value: 'to-space', label: 'تبدیل نیم‌فاصله به فاصله معمولی' },
        { value: 'remove', label: 'حذف کامل نیم‌فاصله‌ها' },
      ] },
    ],
    execute(values) {
      const text = requireText(values.text);
      const out = values.mode === 'to-space' ? text.replace(/\u200c/g, ' ') : values.mode === 'remove' ? text.replace(/\u200c/g, '') : fixPersianZwnj(text);
      return { kind: 'text', text: out, copyText: out };
    },
  },
  'text-cleaner': {
    id: 'text-cleaner',
    inputs: [
      { name: 'text', label: 'متن ورودی', type: 'textarea', rows: 6, required: true },
      { name: 'normalizePersian', label: 'یکسان‌سازی ی و ک فارسی', type: 'checkbox', defaultValue: true },
      { name: 'fixZwnj', label: 'اصلاح نیم‌فاصله‌ها', type: 'checkbox', defaultValue: true },
      { name: 'stripInvisible', label: 'حذف کاراکترهای نامرئی', type: 'checkbox', defaultValue: true },
      { name: 'cleanSpaces', label: 'حذف فاصله‌های تکراری', type: 'checkbox', defaultValue: true },
    ],
    execute(values) {
      let out = requireText(values.text);
      if (values.normalizePersian) out = out.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/ۀ/g, 'ه');
      if (values.stripInvisible) out = out.replace(/[\u200B\u200D\u200E\u200F\uFEFF]/g, '');
      if (values.fixZwnj) out = fixPersianZwnj(out);
      if (values.cleanSpaces) out = out.split(/\r?\n/).map((l) => l.replace(/[ \t]+/g, ' ').trim()).join('\n');
      return { kind: 'text', text: out, copyText: out };
    },
  },
  'extract-links': {
    id: 'extract-links',
    inputs: [{ name: 'text', label: 'متن حاوی لینک', type: 'textarea', rows: 6, required: true }],
    execute(values) {
      const matches = requireText(values.text).match(/https?:\/\/[^\s<>"'\)\]]+/gi) ?? [];
      const unique = Array.from(new Set(matches.map((u) => u.replace(/[.,;!?]+$/, ''))));
      if (!unique.length) return { kind: 'text', text: 'هیچ لینک معتبری در متن یافت نشد.' };
      const out = unique.join('\n');
      return { kind: 'composite', stats: [{ label: 'لینک‌های یکتا', value: toPersianDigits(unique.length), accent: true }], text: out, copyText: out };
    },
  },
  'extract-emails': {
    id: 'extract-emails',
    inputs: [{ name: 'text', label: 'متن حاوی ایمیل', type: 'textarea', rows: 6, required: true }],
    execute(values) {
      const matches = requireText(values.text).match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) ?? [];
      const unique = Array.from(new Set(matches.map((m) => m.toLowerCase())));
      if (!unique.length) return { kind: 'text', text: 'هیچ ایمیلی در متن یافت نشد.' };
      const out = unique.join('\n');
      return { kind: 'composite', stats: [{ label: 'ایمیل‌های یکتا', value: toPersianDigits(unique.length), accent: true }], text: out, copyText: out };
    },
  },
  'list-sorter': {
    id: 'list-sorter',
    inputs: [
      { name: 'text', label: 'فهرست موارد', type: 'textarea', rows: 6, required: true },
      { name: 'delimiter', label: 'جداکننده', type: 'select', defaultValue: 'newline', options: [{ value: 'newline', label: 'خط جدید' }, { value: 'comma', label: 'ویرگول' }] },
      { name: 'mode', label: 'الگو', type: 'select', defaultValue: 'alpha', options: [{ value: 'alpha', label: 'الفبایی صعودی' }, { value: 'alpha-desc', label: 'الفبایی نزولی' }, { value: 'numeric', label: 'عددی صعودی' }, { value: 'numeric-desc', label: 'عددی نزولی' }] },
    ],
    execute(values) {
      const text = requireText(values.text);
      const items = (values.delimiter === 'comma' ? text.split(/[,،]+/) : text.split(/\r?\n/)).map((s) => s.trim()).filter(Boolean);
      if (values.mode === 'alpha') items.sort((a, b) => a.localeCompare(b, 'fa'));
      else if (values.mode === 'alpha-desc') items.sort((a, b) => b.localeCompare(a, 'fa'));
      else if (values.mode === 'numeric') items.sort((a, b) => parseFloat(a) - parseFloat(b));
      else items.sort((a, b) => parseFloat(b) - parseFloat(a));
      const out = values.delimiter === 'comma' ? items.join('، ') : items.join('\n');
      return { kind: 'text', text: out, copyText: out };
    },
  },
  'slug-generator': {
    id: 'slug-generator',
    inputs: [
      { name: 'text', label: 'عنوان یا متن', type: 'text', required: true },
      { name: 'mode', label: 'حالت', type: 'select', defaultValue: 'persian', options: [{ value: 'persian', label: 'حفظ حروف فارسی' }, { value: 'latin', label: 'آوانگاری لاتین (ASCII)' }] },
    ],
    execute(values) {
      let base = requireText(values.text, 'عنوان').trim().toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک');
      if (values.mode === 'latin') {
        base = Array.from(base).map((ch) => FA_TO_LATIN[ch] ?? ch).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      } else {
        base = base.replace(/\u200c/g, '-').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '');
      }
      return { kind: 'code', codeLanguage: 'text', text: base, copyText: base };
    },
  },
};
