# راهنمای انتشار روی GitHub Pages و هاست مستقل

## الف) انتشار خودکار روی GitHub Pages (پیشنهادی)

پروژه از پیش با `base: './'` در `vite.config.ts`، مسیریابی Hash (`#/tool/...`) و فایل `.github/workflows/deploy.yml` پیکربندی شده است تا روی هر زیرمسیر (مانند `https://<username>.github.io/abzarak/`) بدون شکستن لینک یا آیکون اجرا شود.

1. مخزن جدیدی روی GitHub بسازید و کد پروژه را روی شاخه `main` پوش کنید:
   ```bash
   git init
   git add .
   git commit -m "chore: initial release v1.0.0"
   git branch -M main
   git remote add origin https://github.com/<USERNAME>/abzarak.git
   git push -u origin main
   ```
2. در تنظیمات مخزن GitHub به مسیر **Settings → Pages** بروید.
3. در بخش **Build and deployment → Source** گزینه **GitHub Actions** را انتخاب کنید.
4. با هر `push` روی `main`، گردش‌کار خودکار ابتدا `typecheck` و `vitest` را اجرا کرده، سپس نسخه نهایی را Build و روی HTTPS منتشر می‌کند.

## ب) انتشار روی هاست مستقل (Nginx / Apache / Cloudflare Pages)

1. دستور `npm ci && npm run build` را اجرا کنید.
2. محتوای پوشه `dist/` را در ریشه وب‌سرور قرار دهید.
3. حتماً HTTPS را فعال کنید (پیش‌نیاز Service Worker، Web Crypto API و نصب PWA).
4. برای فایل `sw.js` هدر `Cache-Control: no-cache` تنظیم کنید تا مرورگر همیشه نسخه جدید Service Worker را تشخیص دهد.
