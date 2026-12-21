import type { CategoryId, ToolMeta } from '../types/tool';
import { toEnglishDigits } from '../i18n/fa';

const SYNONYMS: Record<string, string[]> = {
  'عکس': ['تصویر', 'image', 'photo', 'jpg', 'png', 'webp'],
  'تصویر': ['عکس', 'image', 'picture'],
  'پسورد': ['گذرواژه', 'رمز', 'password', 'pass'],
  'رمز': ['گذرواژه', 'پسورد', 'password', 'hash'],
  'گذرواژه': ['پسورد', 'رمز', 'password'],
  'تاریخ': ['تقویم', 'شمسی', 'میلادی', 'date', 'jalali', 'shamsi'],
  'شمسی': ['جلالی', 'تاریخ', 'تقویم', 'jalali', 'persian'],
  'پی دی اف': ['pdf', 'سند'],
  'فشرده': ['کم حجم', 'حجم', 'compress', 'minify'],
  'تغییر سایز': ['تغییر اندازه', 'resize', 'ابعاد'],
  'برش': ['کراپ', 'crop'],
  'رنگ': ['color', 'hex', 'rgb', 'hsl', 'پالت'],
  'تایمر': ['زمان سنج', 'پومودورو', 'کرنومتر', 'timer', 'stopwatch'],
  'دنگ': ['سهم', 'مخارج', 'هزینه', 'split'],
  'وام': ['قسط', 'اقساط', 'بهره', 'سود', 'loan'],
  'کیوآر': ['qr', 'بارکد', 'کد'],
  'بارکد': ['barcode', 'qr'],
  'جیسون': ['json', 'formatter', 'validator'],
  'اچ تی ام ال': ['html', 'entity'],
  'تبدیل': ['convert', 'واحد'],
  'لغت': ['واژه', 'واژگان', 'فلش کارت', 'vocab'],
  'متن': ['نوشته', 'کلمه', 'text', 'string'],
  'حروف': ['اعداد', 'رقم', 'عدد'],
  'هش': ['hash', 'sha', 'sha256'],
};

export function normalizeQuery(input: string): string {
  return toEnglishDigits(input)
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ة/g, 'ه')
    .replace(/أ|إ|آ/g, 'ا')
    .replace(/\u200c/g, ' ')
    .replace(/[^\p{L}\p{N}\s.-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function expandTerms(query: string): string[] {
  const norm = normalizeQuery(query);
  if (!norm) return [];
  const terms = new Set<string>([norm]);
  for (const part of norm.split(' ')) {
    if (part.length >= 2) terms.add(part);
    const syns = SYNONYMS[part];
    if (syns) syns.forEach((s) => terms.add(normalizeQuery(s)));
  }
  const fullSyns = SYNONYMS[norm];
  if (fullSyns) fullSyns.forEach((s) => terms.add(normalizeQuery(s)));
  return Array.from(terms);
}

export interface SearchOptions {
  query?: string;
  category?: CategoryId | 'all';
  sortBy?: 'popular' | 'alpha' | 'category';
  onlyFavorites?: boolean;
  favoriteIds?: Set<string>;
}

export function searchTools(tools: ToolMeta[], opts: SearchOptions): ToolMeta[] {
  let list = tools.filter((t) => t.status === 'active');
  if (opts.category && opts.category !== 'all') list = list.filter((t) => t.category === opts.category);
  if (opts.onlyFavorites && opts.favoriteIds) list = list.filter((t) => opts.favoriteIds!.has(t.id));

  const rawQuery = (opts.query ?? '').trim();
  if (!rawQuery) return sortToolList(list, opts.sortBy ?? 'popular');

  const normQuery = normalizeQuery(rawQuery);
  const terms = expandTerms(rawQuery);
  const scored: { tool: ToolMeta; score: number }[] = [];

  for (const tool of list) {
    const fa = normalizeQuery(tool.faName);
    const en = normalizeQuery(tool.enName);
    const desc = normalizeQuery(tool.description);
    const kw = tool.keywords.map(normalizeQuery).join(' ');

    let score = 0;
    if (fa === normQuery || en === normQuery) score += 120;
    else if (fa.startsWith(normQuery) || en.startsWith(normQuery)) score += 80;
    else if (fa.includes(normQuery) || en.includes(normQuery)) score += 55;

    for (const term of terms) {
      if (fa.includes(term)) score += 28;
      if (en.includes(term)) score += 24;
      if (kw.includes(term)) score += 18;
      if (desc.includes(term)) score += 10;
    }

    if (score > 0) {
      if (tool.popular) score += 4;
      scored.push({ tool, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.tool.faName.localeCompare(b.tool.faName, 'fa'));
  return scored.map((s) => s.tool);
}

export function sortToolList(tools: ToolMeta[], sortBy: 'popular' | 'alpha' | 'category'): ToolMeta[] {
  const copy = [...tools];
  if (sortBy === 'alpha') {
    copy.sort((a, b) => a.faName.localeCompare(b.faName, 'fa'));
  } else if (sortBy === 'category') {
    copy.sort((a, b) => a.category.localeCompare(b.category) || a.faName.localeCompare(b.faName, 'fa'));
  } else {
    copy.sort((a, b) => Number(Boolean(b.popular)) - Number(Boolean(a.popular)) || a.faName.localeCompare(b.faName, 'fa'));
  }
  return copy;
}
