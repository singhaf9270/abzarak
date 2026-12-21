import { AbzarakError } from '../errors/errorHandler';
import { formatBytes } from '../i18n/fa';

export type AllowedFileKind = 'image' | 'pdf' | 'text' | 'any';
export interface FileValidationOptions { kind: AllowedFileKind; maxBytes?: number; }

const DEFAULT_LIMITS: Record<AllowedFileKind, number> = {
  image: 25 * 1024 * 1024,
  pdf: 50 * 1024 * 1024,
  text: 10 * 1024 * 1024,
  any: 100 * 1024 * 1024,
};

export interface DetectedFileType { mime: string; extension: string; verifiedByMagicBytes: boolean; }

export async function readFileHeaderBytes(file: File, length = 16): Promise<Uint8Array> {
  const blob = file.slice(0, length);

  // Older File/Blob implementations (including some test DOM environments)
  // do not expose Blob.arrayBuffer(); use FileReader as a compatible fallback.
  if (typeof blob.arrayBuffer === 'function') {
    return new Uint8Array(await blob.arrayBuffer());
  }

  if (typeof FileReader !== 'undefined') {
    const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result instanceof ArrayBuffer) resolve(reader.result);
        else reject(new AbzarakError('FILE_INVALID', 'خواندن محتوای فایل ناموفق بود.'));
      };
      reader.onerror = () => reject(new AbzarakError('FILE_INVALID', 'خواندن محتوای فایل ناموفق بود.'));
      reader.readAsArrayBuffer(blob);
    });
    return new Uint8Array(buffer);
  }

  throw new AbzarakError('FILE_INVALID', 'مرورگر امکان خواندن محتوای فایل را ندارد.');
}

export function detectMagicSignature(bytes: Uint8Array): DetectedFileType | null {
  if (bytes.length < 4) return null;
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47)
    return { mime: 'image/png', extension: 'png', verifiedByMagicBytes: true };
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    return { mime: 'image/jpeg', extension: 'jpg', verifiedByMagicBytes: true };
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38)
    return { mime: 'image/gif', extension: 'gif', verifiedByMagicBytes: true };
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50)
    return { mime: 'image/webp', extension: 'webp', verifiedByMagicBytes: true };
  if (bytes[0] === 0x42 && bytes[1] === 0x4d)
    return { mime: 'image/bmp', extension: 'bmp', verifiedByMagicBytes: true };
  if (bytes.length >= 5 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d)
    return { mime: 'application/pdf', extension: 'pdf', verifiedByMagicBytes: true };
  return null;
}

export async function validateFile(file: File, options: FileValidationOptions): Promise<DetectedFileType> {
  if (!file || !(file instanceof File)) throw new AbzarakError('FILE_INVALID', 'فایلی انتخاب نشده است.');
  if (file.size === 0) throw new AbzarakError('FILE_INVALID', 'فایل انتخاب‌شده خالی است.');

  const maxBytes = options.maxBytes ?? DEFAULT_LIMITS[options.kind];
  if (file.size > maxBytes) {
    throw new AbzarakError('FILE_TOO_LARGE', `حجم فایل (${formatBytes(file.size)}) از سقف مجاز (${formatBytes(maxBytes)}) بیشتر است.`);
  }

  const header = await readFileHeaderBytes(file, 16);
  const sig = detectMagicSignature(header);

  if (options.kind === 'image') {
    const allowed = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/bmp']);
    if (!sig || !allowed.has(sig.mime)) {
      throw new AbzarakError('FILE_INVALID', 'محتوای واقعی فایل، یک تصویر معتبر (PNG، JPG، WebP، GIF یا BMP) نیست.');
    }
    return sig;
  }

  if (options.kind === 'pdf') {
    if (!sig || sig.mime !== 'application/pdf') {
      throw new AbzarakError('FILE_INVALID', 'فایل انتخاب‌شده یک سند PDF معتبر نیست (امضای باینری %PDF یافت نشد).');
    }
    return sig;
  }

  return sig ?? {
    mime: file.type || 'application/octet-stream',
    extension: file.name.split('.').pop()?.toLowerCase() || 'bin',
    verifiedByMagicBytes: false,
  };
}

export class ObjectURLManager {
  private urls = new Set<string>();
  create(blob: Blob): string { const u = URL.createObjectURL(blob); this.urls.add(u); return u; }
  register(url: string): string { if (url.startsWith('blob:')) this.urls.add(url); return url; }
  revokeAll(): void {
    for (const u of this.urls) { try { URL.revokeObjectURL(u); } catch { /* noop */ } }
    this.urls.clear();
  }
}

export function triggerSafeDownload(blob: Blob, filename: string): void {
  const safeName = filename.replace(/[<>:"/\\|?*\u0000-\u001F]/g, '_').slice(0, 140) || 'abzarak-output';
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function loadImageElement(file: File): Promise<{ img: HTMLImageElement; cleanup: () => void }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new AbzarakError('FILE_INVALID', 'امکان رمزگشایی تصویر وجود ندارد. ممکن است فایل خراب باشد.'));
      el.src = url;
    });
    return { img, cleanup: () => URL.revokeObjectURL(url) };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

export function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new AbzarakError('PROCESSING_FAILED', 'تبدیل تصویر خروجی با خطا مواجه شد.'))),
      mime,
      quality
    );
  });
}
