export type ErrorCode =
  | 'VALIDATION_ERROR' | 'FILE_INVALID' | 'FILE_TOO_LARGE'
  | 'PROCESSING_ABORTED' | 'PROCESSING_FAILED' | 'TOOL_NOT_FOUND'
  | 'STORAGE_ERROR' | 'UNSUPPORTED_BROWSER';

export class AbzarakError extends Error {
  public readonly code: ErrorCode;
  public readonly userMessage: string;

  constructor(code: ErrorCode, userMessage: string, internalMessage?: string) {
    super(internalMessage ?? userMessage);
    this.name = 'AbzarakError';
    this.code = code;
    this.userMessage = userMessage;
  }
}

export function toSafeUserMessage(err: unknown): string {
  if (err instanceof AbzarakError) return err.userMessage;
  if (err instanceof DOMException && err.name === 'AbortError') return 'عملیات توسط کاربر لغو شد.';
  if (err instanceof SyntaxError) return 'ساختار ورودی معتبر نیست. لطفاً قالب متن یا کد را بررسی کنید.';
  if (err instanceof Error) {
    const msg = err.message.trim();
    if (msg.length > 0 && msg.length <= 160 && !/[<>]/.test(msg)) return `خطا در پردازش: ${msg}`;
  }
  return 'در اجرای این ابزار خطایی رخ داد. لطفاً ورودی‌ها را بررسی کرده و دوباره تلاش کنید.';
}

export function safeLogError(scope: string, err: unknown): void {
  const code = err instanceof AbzarakError ? err.code : err instanceof Error ? err.name : 'UNKNOWN';
  console.error(`[Abzarak:${scope}]`, code);
}
