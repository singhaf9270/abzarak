import type { CategoryMeta } from '../types/tool';

export const APP_INFO = {
  faName: 'ابزارک',
  enName: 'Abzarak',
  tagline: 'صدها ابزار کاربردی، همیشه در دسترس',
  version: '1.0.0',
} as const;

export const CATEGORIES: CategoryMeta[] = [
  { id: 'text', faName: 'ابزارهای متن', enName: 'Text', description: 'شمارش، پاک‌سازی، مقایسه، استخراج و ویرایش حرفه‌ای متن', icon: 'text', accent: '#6D5DFC' },
  { id: 'dev', faName: 'ابزارهای توسعه‌دهندگان', enName: 'Developer', description: 'قالب‌بندی، کدگذاری، اعتبارسنجی، Regex، JWT و Hash', icon: 'code', accent: '#16B8A6' },
  { id: 'image', faName: 'ابزارهای تصویر', enName: 'Image', description: 'تغییر اندازه، فشرده‌سازی، تبدیل فرمت، برش و واترمارک آفلاین', icon: 'image', accent: '#EC4899' },
  { id: 'pdf', faName: 'ابزارهای PDF', enName: 'PDF', description: 'ادغام، تقسیم، چرخش، جابه‌جایی، استخراج و ساخت فایل PDF', icon: 'pdf', accent: '#EF4444' },
  { id: 'math', faName: 'ابزارهای محاسباتی', enName: 'Math', description: 'درصد، تخفیف، آمار، وام، بهره، هندسه و ماشین‌حساب علمی', icon: 'calc', accent: '#F59E0B' },
  { id: 'datetime', faName: 'تاریخ و زمان', enName: 'Date & Time', description: 'تبدیل دقیق تاریخ شمسی و میلادی، تقویم، سن، تایمر و کرنومتر', icon: 'calendar', accent: '#10B981' },
  { id: 'design', faName: 'ابزارهای طراحی', enName: 'Design', description: 'رنگ، پالت، گرادیان، سایه، کنتراست WCAG و کدهای CSS', icon: 'palette', accent: '#8B5CF6' },
  { id: 'convert', faName: 'ابزارهای تبدیل', enName: 'Converters', description: 'تبدیل واحدهای فیزیکی، داده دیجیتال، CSV، JSON و HTML', icon: 'convert', accent: '#06B6D4' },
  { id: 'study', faName: 'مطالعه و یادگیری', enName: 'Study', description: 'فلش‌کارت، پومودورو، یادداشت، دفترچه واژگان و مرور فاصله‌دار', icon: 'study', accent: '#3B82F6' },
  { id: 'security', faName: 'روزمره و امنیت دیجیتال', enName: 'Everyday & Security', description: 'QR، بارکد، گذرواژه امن، SHA-256 فایل، تبدیل عدد و دنگ', icon: 'shield', accent: '#14B8A6' },
];

export const CATEGORY_MAP: Record<string, CategoryMeta> = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

export function toEnglishDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function formatFaNumber(value: number, maxFraction = 4): string {
  if (!Number.isFinite(value)) return 'نامعتبر';
  return new Intl.NumberFormat('fa-IR', { maximumFractionDigits: maxFraction }).format(value);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${toPersianDigits(bytes)} بایت`;
  if (bytes < 1024 * 1024) return `${formatFaNumber(bytes / 1024, 1)} کیلوبایت`;
  return `${formatFaNumber(bytes / (1024 * 1024), 2)} مگابایت`;
}
