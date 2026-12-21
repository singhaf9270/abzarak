import type { ToolImplementation } from '../../types/tool';
import { AbzarakError } from '../../errors/errorHandler';
import { canvasToBlob, loadImageElement, validateFile } from '../../files/fileEngine';
import { formatBytes, formatFaNumber, toPersianDigits } from '../../i18n/fa';

function getSingleFile(val: unknown): File {
  if (val instanceof File) return val;
  if (Array.isArray(val) && val[0] instanceof File) return val[0];
  throw new AbzarakError('FILE_INVALID', 'لطفاً یک فایل تصویری انتخاب کنید.');
}

function getMultipleFiles(val: unknown): File[] {
  if (Array.isArray(val) && val.length > 0 && val.every((f) => f instanceof File)) return val as File[];
  if (val instanceof File) return [val];
  throw new AbzarakError('FILE_INVALID', 'لطفاً حداقل دو تصویر انتخاب کنید.');
}

export async function extractDominantColors(file: File, count = 6): Promise<{ hex: string; rgb: string; label: string }[]> {
  await validateFile(file, { kind: 'image' });
  const { img, cleanup } = await loadImageElement(file);
  try {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 96 / Math.max(img.naturalWidth, img.naturalHeight));
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new AbzarakError('UNSUPPORTED_BROWSER', 'مرورگر از Canvas 2D پشتیبانی نمی‌کند.');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const buckets = new Map<string, { r: number; g: number; b: number; n: number }>();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      const key = `${Math.round(data[i] / 24) * 24},${Math.round(data[i + 1] / 24) * 24},${Math.round(data[i + 2] / 24) * 24}`;
      const b = buckets.get(key) ?? { r: 0, g: 0, b: 0, n: 0 };
      b.r += data[i]; b.g += data[i + 1]; b.b += data[i + 2]; b.n++;
      buckets.set(key, b);
    }
    const chosen: { r: number; g: number; b: number }[] = [];
    for (const item of Array.from(buckets.values()).sort((a, b) => b.n - a.n)) {
      const r = Math.round(item.r / item.n), g = Math.round(item.g / item.n), b = Math.round(item.b / item.n);
      if (!chosen.some((c) => Math.hypot(c.r - r, c.g - g, c.b - b) < 42)) chosen.push({ r, g, b });
      if (chosen.length >= count) break;
    }
    return chosen.map((c, idx) => ({
      hex: `#${[c.r, c.g, c.b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`,
      rgb: `rgb(${c.r}, ${c.g}, ${c.b})`,
      label: `رنگ ${toPersianDigits(idx + 1)}`,
    }));
  } finally { cleanup(); }
}

export const IMAGE_TOOLS: Record<string, ToolImplementation> = {
  'image-resize': {
    id: 'image-resize',
    inputs: [
      { name: 'file', label: 'انتخاب تصویر', type: 'file', accept: 'image/*', required: true },
      { name: 'width', label: 'عرض جدید (پیکسل)', type: 'number', defaultValue: 1080, min: 16, max: 8000 },
      { name: 'height', label: 'ارتفاع جدید (اختیاری در حفظ نسبت)', type: 'number', min: 16, max: 8000 },
      { name: 'keepAspect', label: 'حفظ نسبت ابعاد', type: 'checkbox', defaultValue: true },
      { name: 'format', label: 'فرمت خروجی', type: 'select', defaultValue: 'image/png', options: [{ value: 'image/png', label: 'PNG' }, { value: 'image/jpeg', label: 'JPG' }, { value: 'image/webp', label: 'WebP' }] },
    ],
    async execute(values, ctx) {
      const file = getSingleFile(values.file);
      await validateFile(file, { kind: 'image' });
      const { img, cleanup } = await loadImageElement(file);
      try {
        let w = Number(values.width) || img.naturalWidth, h = Number(values.height) || img.naturalHeight;
        if (values.keepAspect) {
          if (values.width) h = Math.max(1, Math.round((w / img.naturalWidth) * img.naturalHeight));
          else if (values.height) w = Math.max(1, Math.round((h / img.naturalHeight) * img.naturalWidth));
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.min(8000, Math.max(1, Math.round(w)));
        canvas.height = Math.min(8000, Math.max(1, Math.round(h)));
        const c2d = canvas.getContext('2d')!;
        if (values.format === 'image/jpeg') { c2d.fillStyle = '#FFFFFF'; c2d.fillRect(0, 0, canvas.width, canvas.height); }
        c2d.imageSmoothingEnabled = true; c2d.imageSmoothingQuality = 'high';
        c2d.drawImage(img, 0, 0, canvas.width, canvas.height);
        const mime = String(values.format || 'image/png');
        const ext = mime === 'image/jpeg' ? 'jpg' : mime === 'image/webp' ? 'webp' : 'png';
        const blob = await canvasToBlob(canvas, mime, 0.92);
        return {
          kind: 'composite',
          stats: [{ label: 'ابعاد جدید', value: `${toPersianDigits(canvas.width)} × ${toPersianDigits(canvas.height)}`, accent: true }, { label: 'حجم', value: formatBytes(blob.size) }],
          imageUrl: ctx.registerObjectUrl(URL.createObjectURL(blob)),
          downloads: [{ blob, filename: `resized-${canvas.width}x${canvas.height}.${ext}`, label: 'دانلود تصویر' }],
        };
      } finally { cleanup(); }
    },
  },
  'image-compress': {
    id: 'image-compress',
    inputs: [
      { name: 'file', label: 'انتخاب تصویر', type: 'file', accept: 'image/*', required: true },
      { name: 'quality', label: 'کیفیت (0.1 تا 1)', type: 'range', min: 0.1, max: 1, step: 0.05, defaultValue: 0.72 },
      { name: 'format', label: 'فرمت خروجی', type: 'select', defaultValue: 'image/webp', options: [{ value: 'image/webp', label: 'WebP' }, { value: 'image/jpeg', label: 'JPG' }] },
    ],
    async execute(values, ctx) {
      const file = getSingleFile(values.file);
      await validateFile(file, { kind: 'image' });
      const { img, cleanup } = await loadImageElement(file);
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
        const c2d = canvas.getContext('2d')!;
        if (values.format === 'image/jpeg') { c2d.fillStyle = '#FFFFFF'; c2d.fillRect(0, 0, canvas.width, canvas.height); }
        c2d.drawImage(img, 0, 0);
        const mime = String(values.format || 'image/webp');
        const blob = await canvasToBlob(canvas, mime, Math.min(1, Math.max(0.1, Number(values.quality) || 0.72)));
        const saved = ((file.size - blob.size) / file.size) * 100;
        return {
          kind: 'composite',
          stats: [{ label: 'حجم اولیه', value: formatBytes(file.size) }, { label: 'حجم جدید', value: formatBytes(blob.size), accent: true }, { label: 'کاهش حجم', value: `${formatFaNumber(Math.max(0, saved), 1)}٪`, accent: true }],
          imageUrl: ctx.registerObjectUrl(URL.createObjectURL(blob)),
          downloads: [{ blob, filename: `compressed.${mime === 'image/jpeg' ? 'jpg' : 'webp'}`, label: 'دانلود تصویر فشرده' }],
        };
      } finally { cleanup(); }
    },
  },
  'png-to-jpg': {
    id: 'png-to-jpg',
    inputs: [
      { name: 'file', label: 'تصویر PNG', type: 'file', accept: 'image/*', required: true },
      { name: 'bg', label: 'رنگ پس‌زمینه', type: 'color', defaultValue: '#FFFFFF' },
      { name: 'quality', label: 'کیفیت JPG', type: 'range', min: 0.4, max: 1, step: 0.05, defaultValue: 0.9 },
    ],
    async execute(values, ctx) {
      const file = getSingleFile(values.file);
      await validateFile(file, { kind: 'image' });
      const { img, cleanup } = await loadImageElement(file);
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        const c2d = c.getContext('2d')!;
        c2d.fillStyle = String(values.bg || '#FFFFFF'); c2d.fillRect(0, 0, c.width, c.height);
        c2d.drawImage(img, 0, 0);
        const blob = await canvasToBlob(c, 'image/jpeg', Number(values.quality) || 0.9);
        return { kind: 'image', imageUrl: ctx.registerObjectUrl(URL.createObjectURL(blob)), downloads: [{ blob, filename: 'converted.jpg', label: 'دانلود JPG' }] };
      } finally { cleanup(); }
    },
  },
  'jpg-to-png': {
    id: 'jpg-to-png',
    inputs: [{ name: 'file', label: 'تصویر JPG', type: 'file', accept: 'image/*', required: true }],
    async execute(values, ctx) {
      const file = getSingleFile(values.file);
      await validateFile(file, { kind: 'image' });
      const { img, cleanup } = await loadImageElement(file);
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        c.getContext('2d')!.drawImage(img, 0, 0);
        const blob = await canvasToBlob(c, 'image/png');
        return { kind: 'image', imageUrl: ctx.registerObjectUrl(URL.createObjectURL(blob)), downloads: [{ blob, filename: 'converted.png', label: 'دانلود PNG' }] };
      } finally { cleanup(); }
    },
  },
  'image-to-webp': {
    id: 'image-to-webp',
    inputs: [
      { name: 'file', label: 'تصویر ورودی', type: 'file', accept: 'image/*', required: true },
      { name: 'quality', label: 'کیفیت WebP', type: 'range', min: 0.2, max: 1, step: 0.05, defaultValue: 0.82 },
    ],
    async execute(values, ctx) {
      const file = getSingleFile(values.file);
      await validateFile(file, { kind: 'image' });
      const { img, cleanup } = await loadImageElement(file);
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        c.getContext('2d')!.drawImage(img, 0, 0);
        const blob = await canvasToBlob(c, 'image/webp', Number(values.quality) || 0.82);
        return { kind: 'composite', stats: [{ label: 'حجم اولیه', value: formatBytes(file.size) }, { label: 'حجم WebP', value: formatBytes(blob.size), accent: true }], imageUrl: ctx.registerObjectUrl(URL.createObjectURL(blob)), downloads: [{ blob, filename: 'converted.webp', label: 'دانلود WebP' }] };
      } finally { cleanup(); }
    },
  },
  'image-to-dataurl': {
    id: 'image-to-dataurl',
    inputs: [{ name: 'file', label: 'انتخاب تصویر', type: 'file', accept: 'image/*', required: true }],
    async execute(values) {
      const file = getSingleFile(values.file);
      await validateFile(file, { kind: 'image', maxBytes: 5 * 1024 * 1024 });
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(new AbzarakError('FILE_INVALID', 'خواندن فایل ناموفق بود.'));
        r.readAsDataURL(file);
      });
      return { kind: 'composite', stats: [{ label: 'طول رشته', value: `${toPersianDigits(dataUrl.length)} نویسه`, accent: true }], text: dataUrl, copyText: dataUrl };
    },
  },
  'image-info': {
    id: 'image-info',
    inputs: [{ name: 'file', label: 'انتخاب تصویر', type: 'file', accept: 'image/*', required: true }],
    async execute(values) {
      const file = getSingleFile(values.file);
      const det = await validateFile(file, { kind: 'image' });
      const { img, cleanup } = await loadImageElement(file);
      try {
        return {
          kind: 'stats',
          stats: [
            { label: 'نام فایل', value: file.name },
            { label: 'نوع واقعی (Magic Bytes)', value: det.mime, accent: true },
            { label: 'ابعاد', value: `${toPersianDigits(img.naturalWidth)} × ${toPersianDigits(img.naturalHeight)}`, accent: true },
            { label: 'مگاپیکسل', value: `${formatFaNumber((img.naturalWidth * img.naturalHeight) / 1e6, 2)} MP` },
            { label: 'حجم', value: formatBytes(file.size) },
          ],
          copyText: `${file.name} | ${img.naturalWidth}x${img.naturalHeight} | ${det.mime}`,
        };
      } finally { cleanup(); }
    },
  },
  'image-rotate': {
    id: 'image-rotate',
    inputs: [
      { name: 'file', label: 'تصویر', type: 'file', accept: 'image/*', required: true },
      { name: 'angle', label: 'زاویه', type: 'select', defaultValue: '90', options: [{ value: '0', label: '۰°' }, { value: '90', label: '۹۰° ساعتگرد' }, { value: '180', label: '۱۸۰°' }, { value: '270', label: '۲۷۰°' }] },
      { name: 'flipH', label: 'قرینه افقی', type: 'checkbox', defaultValue: false },
      { name: 'flipV', label: 'قرینه عمودی', type: 'checkbox', defaultValue: false },
    ],
    async execute(values, ctx) {
      const file = getSingleFile(values.file);
      await validateFile(file, { kind: 'image' });
      const { img, cleanup } = await loadImageElement(file);
      try {
        const angle = Number(values.angle) || 0;
        const swap = angle === 90 || angle === 270;
        const c = document.createElement('canvas');
        c.width = swap ? img.naturalHeight : img.naturalWidth;
        c.height = swap ? img.naturalWidth : img.naturalHeight;
        const c2d = c.getContext('2d')!;
        c2d.translate(c.width / 2, c.height / 2);
        c2d.rotate((angle * Math.PI) / 180);
        c2d.scale(values.flipH ? -1 : 1, values.flipV ? -1 : 1);
        c2d.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
        const blob = await canvasToBlob(c, 'image/png');
        return { kind: 'image', imageUrl: ctx.registerObjectUrl(URL.createObjectURL(blob)), downloads: [{ blob, filename: `rotated-${angle}.png`, label: 'دانلود تصویر' }] };
      } finally { cleanup(); }
    },
  },
  'image-crop': {
    id: 'image-crop',
    inputs: [
      { name: 'file', label: 'تصویر', type: 'file', accept: 'image/*', required: true },
      { name: 'preset', label: 'نسبت برش', type: 'select', defaultValue: '1:1', options: [{ value: '1:1', label: '۱:۱ مربع' }, { value: '16:9', label: '۱۶:۹ عریض' }, { value: '4:3', label: '۴:۳' }, { value: '4:5', label: '۴:۵ عمودی' }, { value: 'custom', label: 'مختصات دلخواه' }] },
      { name: 'x', label: 'X (دلخواه)', type: 'number', defaultValue: 0, min: 0 },
      { name: 'y', label: 'Y (دلخواه)', type: 'number', defaultValue: 0, min: 0 },
      { name: 'w', label: 'عرض (دلخواه)', type: 'number', defaultValue: 400, min: 1 },
      { name: 'h', label: 'ارتفاع (دلخواه)', type: 'number', defaultValue: 400, min: 1 },
    ],
    async execute(values, ctx) {
      const file = getSingleFile(values.file);
      await validateFile(file, { kind: 'image' });
      const { img, cleanup } = await loadImageElement(file);
      try {
        let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
        if (values.preset === 'custom') {
          sx = Math.max(0, Number(values.x) || 0); sy = Math.max(0, Number(values.y) || 0);
          sw = Math.min(img.naturalWidth - sx, Math.max(1, Number(values.w) || img.naturalWidth));
          sh = Math.min(img.naturalHeight - sy, Math.max(1, Number(values.h) || img.naturalHeight));
        } else {
          const target = ({ '1:1': 1, '16:9': 16 / 9, '4:3': 4 / 3, '4:5': 4 / 5 } as Record<string, number>)[String(values.preset)] ?? 1;
          if (img.naturalWidth / img.naturalHeight > target) { sw = Math.round(img.naturalHeight * target); sx = Math.round((img.naturalWidth - sw) / 2); }
          else { sh = Math.round(img.naturalWidth / target); sy = Math.round((img.naturalHeight - sh) / 2); }
        }
        const c = document.createElement('canvas');
        c.width = sw; c.height = sh;
        c.getContext('2d')!.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
        const blob = await canvasToBlob(c, 'image/png');
        return { kind: 'composite', stats: [{ label: 'ابعاد برش', value: `${toPersianDigits(sw)} × ${toPersianDigits(sh)}`, accent: true }], imageUrl: ctx.registerObjectUrl(URL.createObjectURL(blob)), downloads: [{ blob, filename: `cropped-${sw}x${sh}.png`, label: 'دانلود تصویر برش‌خورده' }] };
      } finally { cleanup(); }
    },
  },
  'image-square': {
    id: 'image-square',
    inputs: [
      { name: 'file', label: 'تصویر', type: 'file', accept: 'image/*', required: true },
      { name: 'bgMode', label: 'پس‌زمینه', type: 'select', defaultValue: 'blur', options: [{ value: 'blur', label: 'محو (Blur)' }, { value: 'color', label: 'رنگ ثابت' }] },
      { name: 'bgColor', label: 'رنگ پس‌زمینه', type: 'color', defaultValue: '#FFFFFF' },
    ],
    async execute(values, ctx) {
      const file = getSingleFile(values.file);
      await validateFile(file, { kind: 'image' });
      const { img, cleanup } = await loadImageElement(file);
      try {
        const side = Math.max(img.naturalWidth, img.naturalHeight);
        const c = document.createElement('canvas'); c.width = side; c.height = side;
        const c2d = c.getContext('2d')!;
        if (values.bgMode === 'blur') { c2d.save(); c2d.filter = 'blur(28px) brightness(0.85)'; c2d.drawImage(img, -side * 0.1, -side * 0.1, side * 1.2, side * 1.2); c2d.restore(); }
        else { c2d.fillStyle = String(values.bgColor || '#FFFFFF'); c2d.fillRect(0, 0, side, side); }
        c2d.drawImage(img, Math.round((side - img.naturalWidth) / 2), Math.round((side - img.naturalHeight) / 2));
        const blob = await canvasToBlob(c, 'image/jpeg', 0.92);
        return { kind: 'image', imageUrl: ctx.registerObjectUrl(URL.createObjectURL(blob)), downloads: [{ blob, filename: `square-${side}x${side}.jpg`, label: 'دانلود تصویر مربعی' }] };
      } finally { cleanup(); }
    },
  },
  'image-watermark': {
    id: 'image-watermark',
    inputs: [
      { name: 'file', label: 'تصویر', type: 'file', accept: 'image/*', required: true },
      { name: 'text', label: 'متن واترمارک', type: 'text', required: true, defaultValue: 'ابزارک | Abzarak' },
      { name: 'color', label: 'رنگ متن', type: 'color', defaultValue: '#FFFFFF' },
      { name: 'opacity', label: 'شفافیت', type: 'range', min: 0.1, max: 1, step: 0.05, defaultValue: 0.55 },
      { name: 'position', label: 'موقعیت', type: 'select', defaultValue: 'bottom-right', options: [{ value: 'bottom-right', label: 'پایین راست' }, { value: 'bottom-left', label: 'پایین چپ' }, { value: 'center', label: 'مرکز' }, { value: 'top-right', label: 'بالا راست' }] },
    ],
    async execute(values, ctx) {
      const file = getSingleFile(values.file);
      const wm = String(values.text ?? '').trim();
      if (!wm) throw new AbzarakError('VALIDATION_ERROR', 'متن واترمارک را وارد کنید.');
      await validateFile(file, { kind: 'image' });
      const { img, cleanup } = await loadImageElement(file);
      try {
        const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
        const c2d = c.getContext('2d')!; c2d.drawImage(img, 0, 0);
        const fs = Math.max(18, Math.round(c.width * 0.04));
        c2d.font = `700 ${fs}px system-ui, sans-serif`; c2d.globalAlpha = Number(values.opacity) || 0.55;
        c2d.fillStyle = String(values.color || '#FFFFFF'); c2d.shadowColor = 'rgba(0,0,0,0.45)'; c2d.shadowBlur = 6;
        const pad = Math.round(fs * 0.8);
        let x = c.width - pad, y = c.height - pad; c2d.textAlign = 'right'; c2d.textBaseline = 'bottom';
        if (values.position === 'bottom-left') { x = pad; c2d.textAlign = 'left'; }
        else if (values.position === 'top-right') y = pad + fs;
        else if (values.position === 'center') { x = c.width / 2; y = c.height / 2; c2d.textAlign = 'center'; c2d.textBaseline = 'middle'; }
        c2d.fillText(wm, x, y);
        const blob = await canvasToBlob(c, 'image/png');
        return { kind: 'image', imageUrl: ctx.registerObjectUrl(URL.createObjectURL(blob)), downloads: [{ blob, filename: 'watermarked.png', label: 'دانلود تصویر' }] };
      } finally { cleanup(); }
    },
  },
  'image-quality': {
    id: 'image-quality',
    inputs: [
      { name: 'file', label: 'تصویر', type: 'file', accept: 'image/*', required: true },
      { name: 'quality', label: 'کیفیت (0.1 تا 1)', type: 'range', min: 0.1, max: 1, step: 0.05, defaultValue: 0.8 },
    ],
    async execute(values, ctx) {
      const file = getSingleFile(values.file);
      await validateFile(file, { kind: 'image' });
      const { img, cleanup } = await loadImageElement(file);
      try {
        const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
        const c2d = c.getContext('2d')!; c2d.fillStyle = '#FFFFFF'; c2d.fillRect(0, 0, c.width, c.height); c2d.drawImage(img, 0, 0);
        const q = Number(values.quality) || 0.8;
        const blob = await canvasToBlob(c, 'image/jpeg', q);
        return { kind: 'composite', stats: [{ label: 'حجم اولیه', value: formatBytes(file.size) }, { label: 'حجم جدید', value: formatBytes(blob.size), accent: true }], imageUrl: ctx.registerObjectUrl(URL.createObjectURL(blob)), downloads: [{ blob, filename: `quality-${Math.round(q * 100)}.jpg`, label: 'دانلود تصویر' }] };
      } finally { cleanup(); }
    },
  },
  'image-combine': {
    id: 'image-combine',
    inputs: [
      { name: 'files', label: 'انتخاب تصاویر (حداقل ۲)', type: 'files', accept: 'image/*', required: true },
      { name: 'direction', label: 'چیدمان', type: 'select', defaultValue: 'horizontal', options: [{ value: 'horizontal', label: 'افقی' }, { value: 'vertical', label: 'عمودی' }] },
      { name: 'gap', label: 'فاصله (پیکسل)', type: 'number', defaultValue: 16, min: 0, max: 200 },
      { name: 'bg', label: 'رنگ پس‌زمینه', type: 'color', defaultValue: '#FFFFFF' },
    ],
    async execute(values, ctx) {
      const files = getMultipleFiles(values.files);
      if (files.length < 2) throw new AbzarakError('VALIDATION_ERROR', 'حداقل دو تصویر انتخاب کنید.');
      const loaded: { img: HTMLImageElement; cleanup: () => void }[] = [];
      try {
        for (const f of files) { await validateFile(f, { kind: 'image' }); loaded.push(await loadImageElement(f)); }
        const gap = Math.max(0, Number(values.gap) || 0), horiz = values.direction !== 'vertical';
        const tw = horiz ? loaded.reduce((s, l) => s + l.img.naturalWidth, 0) + gap * (loaded.length - 1) : Math.max(...loaded.map((l) => l.img.naturalWidth));
        const th = horiz ? Math.max(...loaded.map((l) => l.img.naturalHeight)) : loaded.reduce((s, l) => s + l.img.naturalHeight, 0) + gap * (loaded.length - 1);
        const c = document.createElement('canvas'); c.width = tw; c.height = th;
        const c2d = c.getContext('2d')!; c2d.fillStyle = String(values.bg || '#FFFFFF'); c2d.fillRect(0, 0, tw, th);
        let off = 0;
        for (const { img } of loaded) {
          if (horiz) { c2d.drawImage(img, off, Math.round((th - img.naturalHeight) / 2)); off += img.naturalWidth + gap; }
          else { c2d.drawImage(img, Math.round((tw - img.naturalWidth) / 2), off); off += img.naturalHeight + gap; }
        }
        const blob = await canvasToBlob(c, 'image/png');
        return { kind: 'image', imageUrl: ctx.registerObjectUrl(URL.createObjectURL(blob)), downloads: [{ blob, filename: 'combined.png', label: 'دانلود تصویر ترکیبی' }] };
      } finally { loaded.forEach((l) => l.cleanup()); }
    },
  },
  'image-palette': {
    id: 'image-palette',
    inputs: [{ name: 'file', label: 'تصویر', type: 'file', accept: 'image/*', required: true }],
    async execute(values) {
      const colors = await extractDominantColors(getSingleFile(values.file), 6);
      return { kind: 'palette', colors, copyText: colors.map((c) => `${c.hex} (${c.rgb})`).join('\n') };
    },
  },
  'text-to-image': {
    id: 'text-to-image',
    inputs: [
      { name: 'text', label: 'متن کارت', type: 'textarea', rows: 4, required: true, defaultValue: 'ابزارک — صدها ابزار کاربردی، همیشه در دسترس' },
      { name: 'color1', label: 'رنگ شروع', type: 'color', defaultValue: '#6D5DFC' },
      { name: 'color2', label: 'رنگ پایان', type: 'color', defaultValue: '#16B8A6' },
      { name: 'textColor', label: 'رنگ نوشته', type: 'color', defaultValue: '#FFFFFF' },
      { name: 'size', label: 'ابعاد', type: 'select', defaultValue: '1080x1080', options: [{ value: '1080x1080', label: 'مربع ۱۰۸۰×۱۰۸۰' }, { value: '1200x630', label: 'بنر ۱۲۰۰×۶۳۰' }, { value: '1080x1920', label: 'استوری ۱۰۸۰×۱۹۲۰' }] },
    ],
    async execute(values, ctx) {
      const text = String(values.text ?? '').trim();
      if (!text) throw new AbzarakError('VALIDATION_ERROR', 'متن کارت خالی است.');
      const [w, h] = String(values.size || '1080x1080').split('x').map(Number);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const c2d = c.getContext('2d')!;
      const g = c2d.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, String(values.color1 || '#6D5DFC')); g.addColorStop(1, String(values.color2 || '#16B8A6'));
      c2d.fillStyle = g; c2d.fillRect(0, 0, w, h);
      const fs = Math.round(Math.min(w, h) * 0.055);
      c2d.fillStyle = String(values.textColor || '#FFFFFF');
      c2d.font = `700 ${fs}px system-ui, sans-serif`; c2d.textAlign = 'center'; c2d.textBaseline = 'middle'; c2d.direction = 'rtl';
      const words = text.split(/\s+/), lines: string[] = [];
      let cur = '';
      for (const wd of words) { const t = cur ? `${cur} ${wd}` : wd; if (c2d.measureText(t).width > w * 0.8 && cur) { lines.push(cur); cur = wd; } else cur = t; }
      if (cur) lines.push(cur);
      const lh = fs * 1.65, sy = h / 2 - ((lines.length - 1) * lh) / 2;
      lines.forEach((l, i) => c2d.fillText(l, w / 2, sy + i * lh));
      const blob = await canvasToBlob(c, 'image/png');
      return { kind: 'image', imageUrl: ctx.registerObjectUrl(URL.createObjectURL(blob)), downloads: [{ blob, filename: `abzarak-card-${w}x${h}.png`, label: 'دانلود کارت PNG' }] };
    },
  },
};
