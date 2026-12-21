import { PDFDocument, PDFName, PDFRawStream, StandardFonts, degrees, rgb } from 'pdf-lib';
import type { ToolImplementation } from '../../types/tool';
import { AbzarakError } from '../../errors/errorHandler';
import { canvasToBlob, loadImageElement, validateFile } from '../../files/fileEngine';
import { formatBytes, formatFaNumber, toEnglishDigits, toPersianDigits } from '../../i18n/fa';

function getPdfFile(val: unknown): File {
  if (val instanceof File) return val;
  if (Array.isArray(val) && val[0] instanceof File) return val[0];
  throw new AbzarakError('FILE_INVALID', 'لطفاً یک فایل PDF انتخاب کنید.');
}

function getFileList(val: unknown): File[] {
  if (Array.isArray(val) && val.length > 0) return val as File[];
  if (val instanceof File) return [val];
  throw new AbzarakError('FILE_INVALID', 'فایلی انتخاب نشده است.');
}

export function parsePageRange(input: string, totalPages: number): number[] {
  const clean = toEnglishDigits(input).trim();
  if (!clean) throw new AbzarakError('VALIDATION_ERROR', 'بازه صفحات را وارد کنید (مثال: 1-3, 5).');
  const indices: number[] = [];
  for (const token of clean.split(/[,،]+/)) {
    const part = token.trim();
    if (!part) continue;
    if (part.includes('-')) {
      const [sStr, eStr] = part.split('-').map((x) => x.trim());
      const start = Number(sStr), end = Number(eStr);
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end > totalPages || start > end) {
        throw new AbzarakError('VALIDATION_ERROR', `بازه صفحه نامعتبر است: ${part}`);
      }
      for (let p = start; p <= end; p++) indices.push(p - 1);
    } else {
      const p = Number(part);
      if (!Number.isInteger(p) || p < 1 || p > totalPages) throw new AbzarakError('VALIDATION_ERROR', `شماره صفحه نامعتبر است: ${part}`);
      indices.push(p - 1);
    }
  }
  if (!indices.length) throw new AbzarakError('VALIDATION_ERROR', 'هیچ صفحه معتبری مشخص نشده است.');
  return indices;
}

async function loadPdf(file: File): Promise<PDFDocument> {
  await validateFile(file, { kind: 'pdf' });
  try { return await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: false }); }
  catch { throw new AbzarakError('FILE_INVALID', 'امکان خواندن PDF وجود ندارد (ممکن است رمزدار یا خراب باشد).'); }
}

export const PDF_TOOLS: Record<string, ToolImplementation> = {
  'pdf-merge': {
    id: 'pdf-merge',
    inputs: [{ name: 'files', label: 'فایل‌های PDF (حداقل ۲ فایل)', type: 'files', accept: 'application/pdf,.pdf', required: true }],
    async execute(values, ctx) {
      const files = getFileList(values.files);
      if (files.length < 2) throw new AbzarakError('VALIDATION_ERROR', 'حداقل ۲ فایل PDF انتخاب کنید.');
      const merged = await PDFDocument.create();
      let totalPages = 0;
      for (let i = 0; i < files.length; i++) {
        if (ctx.signal.aborted) throw new AbzarakError('PROCESSING_ABORTED', 'عملیات لغو شد.');
        ctx.onProgress(Math.round(((i + 1) / files.length) * 85), `خواندن فایل ${toPersianDigits(i + 1)}...`);
        const src = await loadPdf(files[i]);
        const copied = await merged.copyPages(src, src.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
        totalPages += copied.length;
      }
      const blob = new Blob([await merged.save({ useObjectStreams: true })], { type: 'application/pdf' });
      return {
        kind: 'download',
        stats: [{ label: 'فایل‌های ادغام‌شده', value: toPersianDigits(files.length), accent: true }, { label: 'مجموع صفحات', value: toPersianDigits(totalPages), accent: true }, { label: 'حجم', value: formatBytes(blob.size) }],
        downloads: [{ blob, filename: 'abzarak-merged.pdf', label: 'دانلود PDF ادغام‌شده' }],
      };
    },
  },
  'pdf-split': {
    id: 'pdf-split',
    inputs: [
      { name: 'file', label: 'فایل PDF', type: 'file', accept: 'application/pdf,.pdf', required: true },
      { name: 'range', label: 'بازه صفحات (مثال: 1-3, 5)', type: 'text', dir: 'ltr', required: true, placeholder: '1-2' },
    ],
    async execute(values) {
      const src = await loadPdf(getPdfFile(values.file));
      const indices = parsePageRange(String(values.range ?? ''), src.getPageCount());
      const outDoc = await PDFDocument.create();
      (await outDoc.copyPages(src, indices)).forEach((p) => outDoc.addPage(p));
      const blob = new Blob([await outDoc.save({ useObjectStreams: true })], { type: 'application/pdf' });
      return { kind: 'download', stats: [{ label: 'صفحات خروجی', value: toPersianDigits(indices.length), accent: true }], downloads: [{ blob, filename: 'abzarak-split.pdf', label: 'دانلود PDF تقسیم‌شده' }] };
    },
  },
  'pdf-extract-pages': {
    id: 'pdf-extract-pages',
    inputs: [
      { name: 'file', label: 'فایل PDF', type: 'file', accept: 'application/pdf,.pdf', required: true },
      { name: 'pages', label: 'صفحات هدف (مثال: 1, 3-5)', type: 'text', dir: 'ltr', required: true },
    ],
    async execute(values) {
      const src = await loadPdf(getPdfFile(values.file));
      const indices = parsePageRange(String(values.pages ?? ''), src.getPageCount());
      const outDoc = await PDFDocument.create();
      (await outDoc.copyPages(src, indices)).forEach((p) => outDoc.addPage(p));
      const blob = new Blob([await outDoc.save({ useObjectStreams: true })], { type: 'application/pdf' });
      return { kind: 'download', stats: [{ label: 'صفحات استخراج‌شده', value: toPersianDigits(indices.length), accent: true }], downloads: [{ blob, filename: 'abzarak-extracted.pdf', label: 'دانلود PDF' }] };
    },
  },
  'pdf-delete-pages': {
    id: 'pdf-delete-pages',
    inputs: [
      { name: 'file', label: 'فایل PDF', type: 'file', accept: 'application/pdf,.pdf', required: true },
      { name: 'pages', label: 'صفحات جهت حذف (مثال: 2, 4)', type: 'text', dir: 'ltr', required: true },
    ],
    async execute(values) {
      const src = await loadPdf(getPdfFile(values.file));
      const toRemove = new Set(parsePageRange(String(values.pages ?? ''), src.getPageCount()));
      const keep = src.getPageIndices().filter((i) => !toRemove.has(i));
      if (!keep.length) throw new AbzarakError('VALIDATION_ERROR', 'نمی‌توان تمام صفحات سند را حذف کرد.');
      const outDoc = await PDFDocument.create();
      (await outDoc.copyPages(src, keep)).forEach((p) => outDoc.addPage(p));
      const blob = new Blob([await outDoc.save({ useObjectStreams: true })], { type: 'application/pdf' });
      return { kind: 'download', stats: [{ label: 'صفحات باقی‌مانده', value: toPersianDigits(keep.length), accent: true }], downloads: [{ blob, filename: 'abzarak-edited.pdf', label: 'دانلود PDF ویرایش‌شده' }] };
    },
  },
  'pdf-rotate-pages': {
    id: 'pdf-rotate-pages',
    inputs: [
      { name: 'file', label: 'فایل PDF', type: 'file', accept: 'application/pdf,.pdf', required: true },
      { name: 'angle', label: 'زاویه', type: 'select', defaultValue: '90', options: [{ value: '90', label: '۹۰° ساعتگرد' }, { value: '180', label: '۱۸۰°' }, { value: '270', label: '۲۷۰°' }] },
      { name: 'pages', label: 'صفحات هدف (خالی = همه)', type: 'text', dir: 'ltr' },
    ],
    async execute(values) {
      const doc = await loadPdf(getPdfFile(values.file));
      const angle = Number(values.angle) || 90;
      const raw = String(values.pages ?? '').trim();
      const targets = raw ? parsePageRange(raw, doc.getPageCount()) : doc.getPageIndices();
      for (const idx of targets) { const p = doc.getPage(idx); p.setRotation(degrees((p.getRotation().angle + angle) % 360)); }
      const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
      return { kind: 'download', stats: [{ label: 'صفحات چرخیده', value: toPersianDigits(targets.length), accent: true }], downloads: [{ blob, filename: 'abzarak-rotated.pdf', label: 'دانلود PDF' }] };
    },
  },
  'pdf-reorder-pages': {
    id: 'pdf-reorder-pages',
    inputs: [
      { name: 'file', label: 'فایل PDF', type: 'file', accept: 'application/pdf,.pdf', required: true },
      { name: 'order', label: 'ترتیب جدید (مثال: 3, 1, 2 یا reverse)', type: 'text', dir: 'ltr', required: true, defaultValue: 'reverse' },
    ],
    async execute(values) {
      const src = await loadPdf(getPdfFile(values.file));
      const raw = String(values.order ?? '').trim().toLowerCase();
      const indices = raw === 'reverse' ? src.getPageIndices().reverse() : parsePageRange(raw, src.getPageCount());
      const outDoc = await PDFDocument.create();
      (await outDoc.copyPages(src, indices)).forEach((p) => outDoc.addPage(p));
      const blob = new Blob([await outDoc.save({ useObjectStreams: true })], { type: 'application/pdf' });
      return { kind: 'download', stats: [{ label: 'صفحات سند جدید', value: toPersianDigits(indices.length), accent: true }], downloads: [{ blob, filename: 'abzarak-reordered.pdf', label: 'دانلود PDF' }] };
    },
  },
  'pdf-extract-images': {
    id: 'pdf-extract-images',
    inputs: [{ name: 'file', label: 'فایل PDF', type: 'file', accept: 'application/pdf,.pdf', required: true }],
    async execute(values, ctx) {
      const doc = await loadPdf(getPdfFile(values.file));
      const downloads: { blob: Blob; filename: string; label: string }[] = [];
      let count = 0;
      for (const [, obj] of doc.context.enumerateIndirectObjects()) {
        if (obj instanceof PDFRawStream) {
          const subtype = obj.dict.get(PDFName.of('Subtype'));
          const filter = obj.dict.get(PDFName.of('Filter'));
          if (subtype === PDFName.of('Image') && filter && filter.toString().includes('DCTDecode')) {
            count++;
            const blob = new Blob([obj.contents], { type: 'image/jpeg' });
            downloads.push({ blob, filename: `pdf-image-${count}.jpg`, label: `دانلود تصویر ${toPersianDigits(count)} (${formatBytes(blob.size)})` });
          }
        }
      }
      if (!downloads.length) return { kind: 'text', text: 'هیچ تصویر JPEG مستقیمی (DCTDecode) در ساختار این PDF یافت نشد.' };
      return { kind: 'composite', stats: [{ label: 'تصاویر استخراج‌شده', value: toPersianDigits(downloads.length), accent: true }], imageUrl: ctx.registerObjectUrl(URL.createObjectURL(downloads[0].blob)), downloads };
    },
  },
  'pdf-compress': {
    id: 'pdf-compress',
    inputs: [
      { name: 'file', label: 'فایل PDF', type: 'file', accept: 'application/pdf,.pdf', required: true },
      { name: 'stripMeta', label: 'حذف ابرداده‌های نویسنده و عنوان', type: 'checkbox', defaultValue: true },
    ],
    async execute(values) {
      const file = getPdfFile(values.file);
      const doc = await loadPdf(file);
      if (values.stripMeta) { doc.setTitle(''); doc.setAuthor(''); doc.setSubject(''); doc.setKeywords([]); doc.setCreator(''); }
      const blob = new Blob([await doc.save({ useObjectStreams: true, addDefaultPage: false })], { type: 'application/pdf' });
      const savedPct = ((file.size - blob.size) / file.size) * 100;
      return {
        kind: 'download',
        stats: [{ label: 'حجم اولیه', value: formatBytes(file.size) }, { label: 'حجم نهایی', value: formatBytes(blob.size), accent: true }, { label: 'تغییر', value: savedPct > 0 ? `${formatFaNumber(savedPct, 1)}٪ کاهش` : 'بهینه‌شده' }],
        downloads: [{ blob, filename: 'abzarak-optimized.pdf', label: 'دانلود PDF بهینه' }],
      };
    },
  },
  'images-to-pdf': {
    id: 'images-to-pdf',
    inputs: [
      { name: 'files', label: 'انتخاب تصاویر', type: 'files', accept: 'image/*', required: true },
      { name: 'pageSize', label: 'اندازه صفحه', type: 'select', defaultValue: 'a4', options: [{ value: 'a4', label: 'A4 استاندارد' }, { value: 'fit', label: 'هم‌اندازه تصویر' }] },
    ],
    async execute(values, ctx) {
      const files = getFileList(values.files);
      const pdf = await PDFDocument.create();
      for (let i = 0; i < files.length; i++) {
        ctx.onProgress(Math.round(((i + 1) / files.length) * 85), `تصویر ${toPersianDigits(i + 1)}...`);
        const sig = await validateFile(files[i], { kind: 'image' });
        let emb;
        if (sig.mime === 'image/jpeg') emb = await pdf.embedJpg(await files[i].arrayBuffer());
        else if (sig.mime === 'image/png') emb = await pdf.embedPng(await files[i].arrayBuffer());
        else {
          const { img, cleanup } = await loadImageElement(files[i]);
          try {
            const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
            c.getContext('2d')!.drawImage(img, 0, 0);
            emb = await pdf.embedPng(await (await canvasToBlob(c, 'image/png')).arrayBuffer());
          } finally { cleanup(); }
        }
        if (values.pageSize === 'fit') {
          const p = pdf.addPage([emb.width, emb.height]);
          p.drawImage(emb, { x: 0, y: 0, width: emb.width, height: emb.height });
        } else {
          const p = pdf.addPage([595.28, 841.89]);
          const sc = Math.min((595.28 - 72) / emb.width, (841.89 - 72) / emb.height);
          p.drawImage(emb, { x: (595.28 - emb.width * sc) / 2, y: (841.89 - emb.height * sc) / 2, width: emb.width * sc, height: emb.height * sc });
        }
      }
      const blob = new Blob([await pdf.save({ useObjectStreams: true })], { type: 'application/pdf' });
      return { kind: 'download', stats: [{ label: 'تعداد صفحات', value: toPersianDigits(files.length), accent: true }], downloads: [{ blob, filename: 'abzarak-images.pdf', label: 'دانلود PDF' }] };
    },
  },
  'text-to-pdf': {
    id: 'text-to-pdf',
    inputs: [
      { name: 'title', label: 'عنوان سند (اختیاری)', type: 'text' },
      { name: 'text', label: 'متن فارسی یا انگلیسی', type: 'textarea', rows: 9, required: true },
      { name: 'dir', label: 'جهت متن', type: 'select', defaultValue: 'rtl', options: [{ value: 'rtl', label: 'راست‌به‌چپ (فارسی)' }, { value: 'ltr', label: 'چپ‌به‌راست (انگلیسی)' }] },
    ],
    async execute(values, ctx) {
      const text = String(values.text ?? '').trim(), title = String(values.title ?? '').trim();
      if (!text) throw new AbzarakError('VALIDATION_ERROR', 'متن سند خالی است.');
      const pageW = 1240, pageH = 1754, margin = 110, maxW = pageW - margin * 2, fs = 30, lh = 52;
      const isRtl = values.dir !== 'ltr';
      const mc = document.createElement('canvas').getContext('2d')!;
      mc.font = `400 ${fs}px system-ui, -apple-system, sans-serif`;
      const lines: string[] = [];
      for (const para of text.split(/\r?\n/)) {
        if (!para.trim()) { lines.push(''); continue; }
        let cur = '';
        for (const w of para.split(/\s+/)) {
          const test = cur ? `${cur} ${w}` : w;
          if (mc.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
        }
        if (cur) lines.push(cur);
      }
      const perPage = Math.floor((pageH - margin * 2 - 80) / lh);
      const total = Math.max(1, Math.ceil(lines.length / perPage));
      const pdf = await PDFDocument.create();
      for (let p = 0; p < total; p++) {
        ctx.onProgress(Math.round(((p + 1) / total) * 85), `صفحه ${toPersianDigits(p + 1)}...`);
        const c = document.createElement('canvas'); c.width = pageW; c.height = pageH;
        const c2d = c.getContext('2d')!;
        c2d.fillStyle = '#FFFFFF'; c2d.fillRect(0, 0, pageW, pageH);
        c2d.direction = isRtl ? 'rtl' : 'ltr'; c2d.textAlign = isRtl ? 'right' : 'left';
        const ax = isRtl ? pageW - margin : margin;
        let y = margin + 20;
        if (p === 0 && title) { c2d.font = '700 42px system-ui, sans-serif'; c2d.fillStyle = '#6D5DFC'; c2d.fillText(title, ax, y); y += 72; }
        c2d.fillStyle = '#0D1220'; c2d.font = `400 ${fs}px system-ui, sans-serif`;
        for (const l of lines.slice(p * perPage, (p + 1) * perPage)) { c2d.fillText(l, ax, y); y += lh; }
        c2d.font = '400 22px system-ui, sans-serif'; c2d.fillStyle = '#64748B'; c2d.textAlign = 'center';
        c2d.fillText(`${toPersianDigits(p + 1)} / ${toPersianDigits(total)}`, pageW / 2, pageH - 55);
        const emb = await pdf.embedJpg(await (await canvasToBlob(c, 'image/jpeg', 0.92)).arrayBuffer());
        pdf.addPage([595.28, 841.89]).drawImage(emb, { x: 0, y: 0, width: 595.28, height: 841.89 });
      }
      const blob = new Blob([await pdf.save({ useObjectStreams: true })], { type: 'application/pdf' });
      return { kind: 'download', stats: [{ label: 'صفحات', value: toPersianDigits(total), accent: true }], downloads: [{ blob, filename: 'abzarak-text.pdf', label: 'دانلود فایل PDF' }] };
    },
  },
  'pdf-page-numbers': {
    id: 'pdf-page-numbers',
    inputs: [
      { name: 'file', label: 'فایل PDF', type: 'file', accept: 'application/pdf,.pdf', required: true },
      { name: 'position', label: 'موقعیت', type: 'select', defaultValue: 'bottom', options: [{ value: 'bottom', label: 'پایین وسط' }, { value: 'top', label: 'بالا وسط' }] },
      { name: 'start', label: 'شماره شروع', type: 'number', defaultValue: 1, min: 1 },
    ],
    async execute(values) {
      const doc = await loadPdf(getPdfFile(values.file));
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const start = Math.max(1, Number(values.start) || 1), pages = doc.getPages();
      pages.forEach((p, idx) => {
        const { width, height } = p.getSize();
        const label = `${start + idx} / ${start + pages.length - 1}`;
        p.drawText(label, { x: (width - font.widthOfTextAtSize(label, 11)) / 2, y: values.position === 'top' ? height - 26 : 18, size: 11, font, color: rgb(0.35, 0.38, 0.45) });
      });
      const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
      return { kind: 'download', stats: [{ label: 'صفحات شماره‌گذاری‌شده', value: toPersianDigits(pages.length), accent: true }], downloads: [{ blob, filename: 'abzarak-numbered.pdf', label: 'دانلود PDF' }] };
    },
  },
};
