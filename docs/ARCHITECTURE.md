# معماری فنی ابزارک (Abzarak Architecture)

## ۱. انتخاب فناوری و دلایل مهندسی

| لایه | فناوری انتخاب‌شده | دلیل فنی |
|---|---|---|
| زبان و تایپ | **TypeScript 5 (Strict)** | تضمین قراردادهای ورودی/خروجی میان هسته و بیش از ۱۰۰ ماژول ابزار |
| بیلد و باندلر | **Vite 6** | بارگذاری سریع، Tree-Shaking دقیق، پشتیبانی بومی از ES Web Workers و `base: './'` |
| رابط کاربری | **Vanilla TypeScript DOM + CSS Variables** | حذف سربار فریم‌ورک‌های سنگین، جداسازی کامل منطق ابزار از UI، سرعت بارگذاری بالا روی موبایل‌های میان‌رده |
| تقویم شمسی | **jalaali-js (MIT)** | الگوریتم دقیق و آزموده‌شده برای تبدیل تاریخ و کبیسه‌سنجی (بدون تقریب) |
| پردازش PDF | **pdf-lib (MIT)** | پردازش ۱۰۰٪ سمت کاربر برای ادغام، تقسیم، چرخش، جابه‌جایی و ساخت PDF |
| QR و بارکد | **qrcode & jsbarcode (MIT)** | تولید آفلاین خروجی‌های PNG و SVG برداری بدون نیاز به API خارجی |
| ذخیره محلی | **IndexedDB + localStorage Fallback** | حفظ داده‌های ساختاریافته ابزارهای مطالعه و تنظیمات حتی در WebViewهای محدود |
| پردازش سنگین | **Web Workers + AbortController** | عدم مسدودشدن Main Thread هنگام محاسبه هش فایل‌های حجیم و امکان لغو عملیات |

## ۲. ساختار ۱۲ بخش مستقل

```text
abzarak/
├── public/                 # فایل‌های PWA (sw.js, offline.html, manifest.webmanifest, icons)
├── src/
│   ├── core/               # 1. Core Engine (مسیریابی Hash، وضعیت کاربر، تاریخچه)
│   ├── registry/           # 2. Tool Registry و کاتالوگ مرکزی ۱۳۹ ابزار
│   ├── tools/              # 3. Tool Modules (۱۰ دسته مستقل با Lazy Loading)
│   ├── ui/                 # 4. UI Components (Dashboard, ToolView, Icons, CSS)
│   ├── search/             # 5. Search Engine (نرمال‌سازی فارسی + مترادف‌ها + امتیازدهی)
│   ├── storage/            # 6. Storage Engine (IndexedDB + localStorage)
│   ├── files/              # 7. File Processing Engine (Magic Bytes + ObjectURLManager)
│   ├── pwa/                # 8. PWA Engine (ثبت SW، نصب، وضعیت شبکه، به‌روزرسانی)
│   ├── i18n/               # 9. Localization (فارسی، ارقام، فرمت حجم و دسته‌ها)
│   ├── theme/              # 10. Theme Engine (روشن / تاریک / سیستم)
│   ├── errors/             # 11. Error Handling (خطاهای امن بدون نشت داده حساس)
│   └── workers/            # پردازش پس‌زمینه (hash.worker.ts)
└── tests/                  # 12. Testing Infrastructure (Vitest + jsdom)
```

## ۳. سیاست کش PWA

- **درخواست‌های ناوبری (HTML):** `Network-First` با fallback به نسخه کش‌شده و سپس `offline.html` تا کاربران پس از انتشار نسخه جدید در نسخه قدیمی گیر نیفتند.
- **فایل‌های استاتیک باندل‌شده (`assets/`, `icons/`):** `Cache-First` با سقف حجم ۵ مگابایت برای هر فایل.
- **داده‌های خصوصی و فایل‌های کاربر (Blob / Object URL):** هرگز وارد Cache Storage نمی‌شوند و بلافاصله پس از خروج یا اجرای مجدد آزاد (revoke) می‌گردند.
