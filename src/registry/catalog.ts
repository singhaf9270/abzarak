import type { ToolMeta } from '../types/tool';

export const TOOL_CATALOG: ToolMeta[] = [
  {
    "id": "word-counter",
    "faName": "شمارش کلمات",
    "enName": "Word Counter",
    "description": "شمارش دقیق کلمات، جملات، پاراگراف‌ها و زمان تقریبی مطالعه متن.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "شمارش",
      "کلمه",
      "واژه",
      "word",
      "count"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن فارسی یا انگلیسی را وارد کنید تا آمار دقیق واژگان نمایش داده شود.",
    "popular": true,
    "recommended": true,
    "relatedIds": [
      "char-counter",
      "line-counter",
      "word-frequency"
    ]
  },
  {
    "id": "char-counter",
    "faName": "شمارش نویسه‌ها",
    "enName": "Character Counter",
    "description": "محاسبه تعداد نویسه‌ها با و بدون فاصله، حروف، ارقام و حجم بایتی UTF-8.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "کاراکتر",
      "نویسه",
      "حرف",
      "utf8"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن را وارد کنید تا تعداد نویسه‌ها و حجم بایتی محاسبه شود.",
    "relatedIds": [
      "word-counter",
      "line-counter"
    ]
  },
  {
    "id": "line-counter",
    "faName": "شمارش خطوط",
    "enName": "Line Counter",
    "description": "شمارش کل خطوط، خطوط غیرخالی، خطوط خالی و طول بلندترین خط.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "خط",
      "سطر",
      "line",
      "count"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن چندخطی را وارد کنید تا آمار سطرها محاسبه شود.",
    "relatedIds": [
      "remove-empty-lines",
      "word-counter"
    ]
  },
  {
    "id": "remove-extra-spaces",
    "faName": "حذف فاصله‌های اضافی",
    "enName": "Remove Extra Spaces",
    "description": "حذف فاصله‌های تکراری و فضای خالی ابتدا و انتهای خطوط.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "فاصله",
      "اسپیس",
      "پاکسازی",
      "trim"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن دارای فاصله‌های نامنظم را وارد کنید.",
    "popular": true,
    "relatedIds": [
      "text-cleaner",
      "zwnj-converter"
    ]
  },
  {
    "id": "remove-empty-lines",
    "faName": "حذف خطوط خالی",
    "enName": "Remove Empty Lines",
    "description": "پاک‌کردن سریع تمام خطوط خالی یا صرفاً دارای فاصله از متن.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "خط خالی",
      "سطر خالی",
      "empty lines"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن چندخطی را وارد کنید تا خطوط تهی حذف شوند.",
    "relatedIds": [
      "remove-duplicate-lines",
      "remove-extra-spaces"
    ]
  },
  {
    "id": "remove-duplicate-lines",
    "faName": "حذف خطوط تکراری",
    "enName": "Remove Duplicate Lines",
    "description": "حذف سطرهای تکراری با حفظ ترتیب اولیه و کنترل حساسیت حروف.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "تکراری",
      "یکتا",
      "unique",
      "dedupe"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "فهرست چندخطی را وارد کنید تا موارد تکراری حذف شوند.",
    "popular": true,
    "relatedIds": [
      "sort-lines",
      "list-sorter"
    ]
  },
  {
    "id": "sort-lines",
    "faName": "مرتب‌سازی خطوط",
    "enName": "Sort Lines",
    "description": "مرتب‌سازی خطوط به‌صورت صعودی، نزولی، بر اساس طول یا تصادفی.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "مرتب سازی",
      "الفبا",
      "sort",
      "lines"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "خطوط متن را وارد کرده و الگوی مرتب‌سازی را برگزینید.",
    "relatedIds": [
      "list-sorter",
      "remove-duplicate-lines"
    ]
  },
  {
    "id": "reverse-text",
    "faName": "معکوس‌کردن متن",
    "enName": "Reverse Text",
    "description": "برعکس‌کردن متن بر اساس نویسه، کلمه یا ترتیب خطوط.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "معکوس",
      "برعکس",
      "reverse"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "حالت معکوس‌سازی را انتخاب و اجرا کنید.",
    "relatedIds": [
      "case-converter",
      "sort-lines"
    ]
  },
  {
    "id": "case-converter",
    "faName": "تبدیل حروف بزرگ و کوچک",
    "enName": "Case Converter",
    "description": "تبدیل متن انگلیسی به UPPERCASE، lowercase، camelCase، snake_case و kebab-case.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "حروف بزرگ",
      "حروف کوچک",
      "camelcase",
      "snake_case"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن انگلیسی و سبک نگارش دلخواه را انتخاب کنید.",
    "relatedIds": [
      "title-case",
      "slug-generator"
    ]
  },
  {
    "id": "title-case",
    "faName": "تبدیل متن به عنوان",
    "enName": "Title Case Converter",
    "description": "تبدیل جملات انگلیسی به قالب استاندارد عنوان (Title Case).",
    "category": "text",
    "icon": "text",
    "keywords": [
      "عنوان",
      "تیتر",
      "title case"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "جمله انگلیسی را وارد کنید تا حرف اول کلمات کلیدی بزرگ شود.",
    "relatedIds": [
      "case-converter",
      "slug-generator"
    ]
  },
  {
    "id": "text-compare",
    "faName": "مقایسه دو متن",
    "enName": "Text Compare",
    "description": "بررسی شباهت و تفاوت دو متن همراه با درصد تطابق و خلاصه تغییرات.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "مقایسه",
      "تطبیق",
      "شباهت",
      "compare"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن اول و دوم را وارد کنید تا درصد شباهت محاسبه شود.",
    "relatedIds": [
      "text-diff",
      "word-counter"
    ]
  },
  {
    "id": "text-diff",
    "faName": "یافتن تفاوت متن",
    "enName": "Text Diff",
    "description": "نمایش خط‌به‌خط خطوط اضافه‌شده و حذف‌شده میان دو نسخه با الگوریتم LCS.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "تفاوت",
      "دیف",
      "diff",
      "تغییرات"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "نسخه قدیمی و جدید متن را وارد کنید تا تغییرات رنگ‌بندی شوند.",
    "popular": true,
    "relatedIds": [
      "text-compare"
    ]
  },
  {
    "id": "keyword-extractor",
    "faName": "استخراج کلمات کلیدی",
    "enName": "Keyword Extractor",
    "description": "شناسایی کلیدواژه‌های اصلی با فیلتر کلمات توقف فارسی و انگلیسی.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "کلیدواژه",
      "کلمات کلیدی",
      "سئو",
      "keyword"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن مقاله را وارد کنید تا پرتکرارترین کلیدواژه‌ها استخراج شوند.",
    "relatedIds": [
      "word-frequency",
      "word-counter"
    ]
  },
  {
    "id": "word-frequency",
    "faName": "محاسبه فراوانی واژه‌ها",
    "enName": "Word Frequency",
    "description": "جدول تعداد و درصد تکرار تمامی واژه‌های موجود در متن.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "فراوانی",
      "تکرار",
      "آمار واژه",
      "frequency"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن را وارد کنید تا جدول فراوانی واژه‌ها ساخته شود.",
    "relatedIds": [
      "keyword-extractor",
      "word-counter"
    ]
  },
  {
    "id": "zwnj-converter",
    "faName": "تبدیل نیم‌فاصله و فاصله",
    "enName": "ZWNJ Converter",
    "description": "اصلاح خودکار نیم‌فاصله‌های فارسی (می‌، ها، تر، ترین) یا تبدیل آن به فاصله.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "نیم فاصله",
      "ویراستاری",
      "فارسی",
      "zwnj"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "حالت اصلاح هوشمند یا تبدیل نیم‌فاصله را انتخاب کنید.",
    "popular": true,
    "recommended": true,
    "relatedIds": [
      "text-cleaner",
      "remove-extra-spaces"
    ]
  },
  {
    "id": "text-cleaner",
    "faName": "پاک‌سازی متن",
    "enName": "Text Cleaner",
    "description": "یکسان‌سازی ی و ک فارسی، حذف کاراکترهای نامرئی و اصلاح فاصله‌ها.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "پاکسازی",
      "ویراستار",
      "ی و ک",
      "cleaner"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "گزینه‌های پاک‌سازی دلخواه را فعال کرده و متن را پردازش کنید.",
    "popular": true,
    "relatedIds": [
      "zwnj-converter",
      "remove-extra-spaces",
      "persian-english-digits"
    ]
  },
  {
    "id": "extract-links",
    "faName": "استخراج لینک‌ها",
    "enName": "Link Extractor",
    "description": "شناسایی و فهرست‌برداری تمامی نشانی‌های HTTP/HTTPS یکتا از متن.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "لینک",
      "نشانی",
      "آدرس",
      "url"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن حاوی لینک را وارد کنید تا آدرس‌های یکتا جدا شوند.",
    "relatedIds": [
      "extract-emails",
      "url-encoder"
    ]
  },
  {
    "id": "extract-emails",
    "faName": "استخراج ایمیل‌ها",
    "enName": "Email Extractor",
    "description": "استخراج سریع تمام نشانی‌های ایمیل معتبر و یکتا از متن.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "ایمیل",
      "پست الکترونیک",
      "email"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن را وارد کنید تا ایمیل‌های یکتا استخراج شوند.",
    "relatedIds": [
      "extract-links",
      "remove-duplicate-lines"
    ]
  },
  {
    "id": "list-sorter",
    "faName": "مرتب‌سازی فهرست",
    "enName": "List Sorter",
    "description": "مرتب‌سازی فهرست‌های جداشده با خط جدید یا ویرگول به‌صورت الفبایی یا عددی.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "فهرست",
      "لیست",
      "مرتب سازی",
      "list"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "جداکننده ورودی و الگوی مرتب‌سازی را انتخاب کنید.",
    "relatedIds": [
      "sort-lines",
      "remove-duplicate-lines"
    ]
  },
  {
    "id": "slug-generator",
    "faName": "تبدیل متن به Slug",
    "enName": "Slug Generator",
    "description": "ساخت نشانی اینترنتی تمیز (URL Slug) با حفظ فارسی یا آوانگاری لاتین.",
    "category": "text",
    "icon": "text",
    "keywords": [
      "اسلاگ",
      "نشانی",
      "سئو",
      "slug"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "عنوان مقاله و نوع خروجی (فارسی یا لاتین) را انتخاب کنید.",
    "relatedIds": [
      "url-encoder",
      "case-converter"
    ]
  },
  {
    "id": "json-formatter",
    "faName": "قالب‌بندی JSON",
    "enName": "JSON Formatter",
    "description": "مرتب‌سازی و خواناسازی ساختار JSON با تنظیم تورفتگی و مرتب‌سازی کلیدها.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "json",
      "جیسون",
      "فرمت",
      "format"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن JSON را وارد کرده و میزان تورفتگی را انتخاب کنید.",
    "popular": true,
    "recommended": true,
    "relatedIds": [
      "json-validator",
      "json-minifier",
      "json-beautifier"
    ]
  },
  {
    "id": "json-validator",
    "faName": "اعتبارسنجی JSON",
    "enName": "JSON Validator",
    "description": "بررسی صحت نحوی JSON همراه با گزارش خطا، عمق ساختار و تعداد کلیدها.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "json",
      "اعتبارسنجی",
      "validate",
      "lint"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "کد JSON را وارد کنید تا اعتبار ساختاری آن بررسی شود.",
    "relatedIds": [
      "json-formatter",
      "json-minifier"
    ]
  },
  {
    "id": "json-minifier",
    "faName": "فشرده‌سازی JSON",
    "enName": "JSON Minifier",
    "description": "حذف فاصله‌ها و خطوط اضافه JSON همراه با گزارش درصد کاهش حجم.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "json",
      "فشرده",
      "مینیفای",
      "minify"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "کد JSON را قرار دهید تا نسخه فشرده تولید شود.",
    "relatedIds": [
      "json-formatter",
      "json-beautifier"
    ]
  },
  {
    "id": "json-beautifier",
    "faName": "زیباسازی JSON",
    "enName": "JSON Beautifier",
    "description": "زیباسازی JSON همراه با مرتب‌سازی الفبایی کلیدها.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "json",
      "زیباسازی",
      "beautify"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "JSON فشرده یا نامرتب را وارد کنید.",
    "relatedIds": [
      "json-formatter",
      "json-validator"
    ]
  },
  {
    "id": "xml-formatter",
    "faName": "قالب‌بندی XML",
    "enName": "XML Formatter",
    "description": "تورفتگی و خواناسازی اسناد XML و SVG به‌صورت امن با DOMParser.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "xml",
      "فرمت",
      "svg",
      "format"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "کد XML را وارد کنید تا ساختار آن مرتب شود.",
    "relatedIds": [
      "xml-validator",
      "html-formatter"
    ]
  },
  {
    "id": "xml-validator",
    "faName": "اعتبارسنجی XML",
    "enName": "XML Validator",
    "description": "بررسی صحت ساختار تگ‌های XML و گزارش خطای تجزیه.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "xml",
      "اعتبارسنجی",
      "validate"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "سند XML را وارد کنید تا سلامت تگ‌ها بررسی شود.",
    "relatedIds": [
      "xml-formatter",
      "json-validator"
    ]
  },
  {
    "id": "base64-encoder",
    "faName": "کدگذاری Base64",
    "enName": "Base64 Encoder",
    "description": "تبدیل امن متن (با پشتیبانی کامل از فارسی UTF-8) به رشته Base64.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "base64",
      "انکد",
      "کدگذاری",
      "encode"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن را وارد کرده و در صورت نیاز گزینه URL-Safe را فعال کنید.",
    "popular": true,
    "relatedIds": [
      "base64-decoder",
      "url-encoder"
    ]
  },
  {
    "id": "base64-decoder",
    "faName": "رمزگشایی Base64",
    "enName": "Base64 Decoder",
    "description": "بازگردانی رشته‌های Base64 و Base64URL به متن اصلی UTF-8.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "base64",
      "دیکد",
      "رمزگشایی",
      "decode"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "رشته Base64 را وارد کنید تا متن اصلی بازیابی شود.",
    "relatedIds": [
      "base64-encoder",
      "jwt-decoder"
    ]
  },
  {
    "id": "url-encoder",
    "faName": "کدگذاری URL",
    "enName": "URL Encoder",
    "description": "تبدیل کاراکترهای خاص و فارسی به قالب درصد-کدگذاری استاندارد.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "url",
      "انکد",
      "لینک",
      "encode"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "نشانی یا پارامتر را وارد کنید.",
    "relatedIds": [
      "url-decoder",
      "slug-generator"
    ]
  },
  {
    "id": "url-decoder",
    "faName": "رمزگشایی URL",
    "enName": "URL Decoder",
    "description": "تبدیل نشانی‌های کدگذاری‌شده با درصد به متن خوانای فارسی و انگلیسی.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "url",
      "دیکد",
      "لینک فارسی",
      "decode"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "لینک کدگذاری‌شده را وارد کنید.",
    "relatedIds": [
      "url-encoder",
      "extract-links"
    ]
  },
  {
    "id": "html-entity-encoder",
    "faName": "کدگذاری HTML Entity",
    "enName": "HTML Entity Encoder",
    "description": "تبدیل کاراکترهای حساس HTML برای پیشگیری از XSS.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "html",
      "entity",
      "escape",
      "xss"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن یا کد HTML را وارد کنید.",
    "relatedIds": [
      "html-entity-decoder",
      "text-to-html"
    ]
  },
  {
    "id": "html-entity-decoder",
    "faName": "رمزگشایی HTML Entity",
    "enName": "HTML Entity Decoder",
    "description": "بازگردانی Entityهای HTML به نویسه‌های اصلی بدون اجرای اسکریپت.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "html",
      "entity",
      "unescape",
      "decode"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "رشته حاوی Entity را وارد کنید.",
    "relatedIds": [
      "html-entity-encoder",
      "html-to-text"
    ]
  },
  {
    "id": "uuid-generator",
    "faName": "تولید UUID",
    "enName": "UUID Generator",
    "description": "تولید دسته‌ای شناسه‌های یکتای UUID نسخه ۴ با تولیدکننده امن رمزنگاری.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "uuid",
      "guid",
      "شناسه",
      "v4"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "تعداد UUID مورد نیاز (تا ۵۰۰ عدد) را مشخص کنید.",
    "popular": true,
    "relatedIds": [
      "random-id-gen",
      "dev-password-generator"
    ]
  },
  {
    "id": "dev-password-generator",
    "faName": "تولید گذرواژه توسعه‌دهندگان",
    "enName": "Password Generator",
    "description": "تولید کلیدهای API و گذرواژه‌های تصادفی با crypto.getRandomValues.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "password",
      "گذرواژه",
      "api key",
      "secret"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "طول و تعداد کلیدهای مورد نیاز را تنظیم کنید.",
    "relatedIds": [
      "password-gen",
      "password-strength"
    ]
  },
  {
    "id": "regex-tester",
    "faName": "آزمونگر Regex",
    "enName": "Regex Tester",
    "description": "آزمایش عبارات باقاعده با پرچم‌های استاندارد و نمایش جدول تطابق‌ها.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "regex",
      "regexp",
      "الگو",
      "عبارت باقاعده"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "الگو، پرچم‌ها و متن نمونه را وارد کنید.",
    "popular": true,
    "limitations": "حداکثر طول متن ۲۰۰ هزار نویسه و حداکثر ۵۰۰ تطابق برای محافظت از ReDoS.",
    "relatedIds": [
      "extract-links",
      "extract-emails"
    ]
  },
  {
    "id": "jwt-decoder",
    "faName": "رمزگشایی JWT",
    "enName": "JWT Decoder",
    "description": "بررسی Header، Payload و وضعیت انقضای توکن JWT کاملاً محلی در مرورگر.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "jwt",
      "توکن",
      "token",
      "decode"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "توکن JWT را قرار دهید تا ساختار آن محلی رمزگشایی شود.",
    "popular": true,
    "limitations": "بررسی امضای رمزنگاری نیازمند کلید سمت سرور است.",
    "relatedIds": [
      "base64-decoder",
      "json-formatter"
    ]
  },
  {
    "id": "dev-timestamp-converter",
    "faName": "تبدیل Timestamp توسعه‌دهندگان",
    "enName": "Timestamp Converter",
    "description": "تبدیل Unix Timestamp به تاریخ ISO، میلادی و شمسی.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "timestamp",
      "unix",
      "epoch",
      "iso"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "عدد Timestamp یا تاریخ ISO را وارد کنید.",
    "relatedIds": [
      "timestamp-tool",
      "gregorian-to-jalali"
    ]
  },
  {
    "id": "hash-generator",
    "faName": "تولید Hash",
    "enName": "Hash Generator",
    "description": "محاسبه خلاصه رمزنگاری SHA-1، SHA-256، SHA-384 و SHA-512 با Web Crypto API.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "hash",
      "هش",
      "sha256",
      "sha512"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن ورودی را وارد کنید تا هش‌های استاندارد محاسبه شوند.",
    "relatedIds": [
      "file-sha256",
      "base64-encoder"
    ]
  },
  {
    "id": "html-formatter",
    "faName": "قالب‌بندی HTML",
    "enName": "HTML Formatter",
    "description": "تورفتگی و مرتب‌سازی کد HTML بدون اجرای اسکریپت‌های درونی.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "html",
      "فرمت",
      "زیباسازی",
      "beautify"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "کد HTML را وارد کنید.",
    "relatedIds": [
      "xml-formatter",
      "css-formatter"
    ]
  },
  {
    "id": "css-formatter",
    "faName": "قالب‌بندی CSS",
    "enName": "CSS Formatter",
    "description": "مرتب‌سازی یا فشرده‌سازی کدهای CSS.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "css",
      "استایل",
      "minify",
      "beautify"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "کد CSS و حالت زیباسازی یا فشرده‌سازی را برگزینید.",
    "relatedIds": [
      "html-formatter",
      "js-formatter"
    ]
  },
  {
    "id": "js-formatter",
    "faName": "قالب‌بندی JavaScript",
    "enName": "JavaScript Formatter",
    "description": "مرتب‌سازی تورفتگی بلوک‌های کد جاوااسکریپت و تایپ‌اسکریپت.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "javascript",
      "js",
      "فرمت",
      "code"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "کد جاوااسکریپت را وارد کنید.",
    "relatedIds": [
      "json-formatter",
      "css-formatter"
    ]
  },
  {
    "id": "dev-color-converter",
    "faName": "تبدیل کد رنگ",
    "enName": "Color Code Converter",
    "description": "تبدیل هم‌زمان HEX، RGB، HSL و متغیرهای CSS.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "color",
      "رنگ",
      "hex",
      "rgb",
      "hsl"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "کد HEX را وارد کنید.",
    "relatedIds": [
      "hex-to-rgb",
      "rgb-to-hsl",
      "color-picker"
    ]
  },
  {
    "id": "lorem-ipsum",
    "faName": "تولید متن ساختگی (Lorem Ipsum)",
    "enName": "Lorem Ipsum Generator",
    "description": "تولید متن آزمایشی فارسی و انگلیسی برای طراحی.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "لورم",
      "متن ساختگی",
      "lorem",
      "ipsum"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "زبان و تعداد پاراگراف‌ها را انتخاب کنید.",
    "relatedIds": [
      "random-text-gen",
      "word-counter"
    ]
  },
  {
    "id": "dev-qr-generator",
    "faName": "تولید QR Code توسعه‌دهندگان",
    "enName": "QR Code Generator",
    "description": "ساخت QR Code با سطح تصحیح خطای L/M/Q/H و دانلود PNG.",
    "category": "dev",
    "icon": "code",
    "keywords": [
      "qr",
      "کیوآر",
      "کد",
      "لینک"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "محتوا، ابعاد و سطح تصحیح خطا را مشخص کنید.",
    "relatedIds": [
      "qr-code-maker",
      "barcode-maker"
    ]
  },
  {
    "id": "image-resize",
    "faName": "تغییر اندازه تصویر",
    "enName": "Image Resizer",
    "description": "تغییر عرض و ارتفاع تصویر با حفظ نسبت ابعاد به‌صورت آفلاین.",
    "category": "image",
    "icon": "image",
    "keywords": [
      "تغییر اندازه",
      "سایز",
      "ابعاد",
      "resize"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "تصویر و ابعاد جدید را انتخاب کنید.",
    "popular": true,
    "recommended": true,
    "limitations": "حداکثر حجم فایل ۲۵ مگابایت.",
    "relatedIds": [
      "image-compress",
      "image-crop"
    ]
  },
  {
    "id": "image-compress",
    "faName": "فشرده‌سازی تصویر",
    "enName": "Image Compressor",
    "description": "کاهش حجم تصاویر JPG و WebP با کنترل کیفیت و درصد صرفه‌جویی.",
    "category": "image",
    "icon": "image",
    "keywords": [
      "فشرده سازی",
      "کم حجم",
      "عکس",
      "compress"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "تصویر، کیفیت و فرمت خروجی را تنظیم کنید.",
    "popular": true,
    "relatedIds": [
      "image-quality",
      "image-to-webp"
    ]
  },
  {
    "id": "png-to-jpg",
    "faName": "تبدیل PNG به JPG",
    "enName": "PNG to JPG",
    "description": "تبدیل PNG به JPG با انتخاب رنگ پس‌زمینه برای نواحی شفاف.",
    "category": "image",
    "icon": "image",
    "keywords": [
      "png",
      "jpg",
      "jpeg",
      "تبدیل عکس"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "تصویر PNG و رنگ پس‌زمینه را انتخاب کنید.",
    "relatedIds": [
      "jpg-to-png",
      "image-to-webp"
    ]
  },
  {
    "id": "jpg-to-png",
    "faName": "تبدیل JPG به PNG",
    "enName": "JPG to PNG",
    "description": "تبدیل تصاویر JPEG به فرمت PNG در مرورگر.",
    "category": "image",
    "icon": "image",
    "keywords": [
      "jpg",
      "png",
      "تبدیل عکس"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "فایل JPG را انتخاب کرده و PNG دانلود کنید.",
    "relatedIds": [
      "png-to-jpg",
      "image-to-webp"
    ]
  },
  {
    "id": "image-to-webp",
    "faName": "تبدیل به WebP",
    "enName": "Convert to WebP",
    "description": "تبدیل تصاویر به فرمت مدرن و کم‌حجم WebP.",
    "category": "image",
    "icon": "image",
    "keywords": [
      "webp",
      "وب پی",
      "تبدیل عکس"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "تصویر را انتخاب و کیفیت WebP را تنظیم کنید.",
    "popular": true,
    "relatedIds": [
      "image-compress",
      "png-to-jpg"
    ]
  },
  {
    "id": "image-to-dataurl",
    "faName": "تبدیل تصویر به Data URL",
    "enName": "Image to Data URL",
    "description": "تبدیل تصویر به رشته Base64 Data URL آماده استفاده در وب.",
    "category": "image",
    "icon": "image",
    "keywords": [
      "data url",
      "base64",
      "تصویر"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "تصویر (حداکثر ۵ مگابایت) را انتخاب کنید.",
    "relatedIds": [
      "base64-encoder",
      "image-info"
    ]
  },
  {
    "id": "image-info",
    "faName": "استخراج اطلاعات تصویر",
    "enName": "Image Info Inspector",
    "description": "نمایش ابعاد، مگاپیکسل، نسبت تصویر و نوع واقعی با Magic Bytes.",
    "category": "image",
    "icon": "image",
    "keywords": [
      "اطلاعات عکس",
      "ابعاد",
      "متادیتا",
      "info"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "فایل تصویر را انتخاب کنید.",
    "relatedIds": [
      "image-palette",
      "image-resize"
    ]
  },
  {
    "id": "image-rotate",
    "faName": "چرخاندن تصویر",
    "enName": "Image Rotate & Flip",
    "description": "چرخش ۹۰/۱۸۰/۲۷۰ درجه و قرینه‌سازی افقی و عمودی تصویر.",
    "category": "image",
    "icon": "image",
    "keywords": [
      "چرخش",
      "چرخاندن",
      "قرینه",
      "rotate"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "زاویه چرخش و گزینه قرینه را انتخاب کنید.",
    "relatedIds": [
      "image-crop",
      "image-resize"
    ]
  },
  {
    "id": "image-crop",
    "faName": "برش تصویر",
    "enName": "Image Cropper",
    "description": "برش مرکزی با نسبت‌های استاندارد یا مختصات دقیق پیکسلی.",
    "category": "image",
    "icon": "image",
    "keywords": [
      "برش",
      "کراپ",
      "crop"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "نسبت استاندارد یا مختصات دلخواه را وارد کنید.",
    "relatedIds": [
      "image-square",
      "image-resize"
    ]
  },
  {
    "id": "image-square",
    "faName": "ساخت تصویر مربعی",
    "enName": "Square Image Maker",
    "description": "تبدیل تصویر به قاب ۱:۱ با پس‌زمینه محو (Blur) یا رنگ ثابت.",
    "category": "image",
    "icon": "image",
    "keywords": [
      "مربعی",
      "اینستاگرام",
      "پروفایل",
      "square"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "تصویر و نوع پس‌زمینه را انتخاب کنید.",
    "relatedIds": [
      "image-crop",
      "image-resize"
    ]
  },
  {
    "id": "image-watermark",
    "faName": "افزودن واترمارک",
    "enName": "Image Watermark",
    "description": "درج واترمارک متنی با کنترل رنگ، شفافیت و موقعیت.",
    "category": "image",
    "icon": "image",
    "keywords": [
      "واترمارک",
      "نشان",
      "watermark"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "تصویر، متن واترمارک و شفافیت را تنظیم کنید.",
    "relatedIds": [
      "text-to-image",
      "image-compress"
    ]
  },
  {
    "id": "image-quality",
    "faName": "تنظیم کیفیت تصویر",
    "enName": "Image Quality Tuner",
    "description": "تنظیم دقیق کیفیت خروجی JPG و مقایسه حجم قبل و بعد.",
    "category": "image",
    "icon": "image",
    "keywords": [
      "کیفیت",
      "حجم عکس",
      "quality"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "کیفیت مورد نظر را تنظیم کنید.",
    "relatedIds": [
      "image-compress",
      "image-to-webp"
    ]
  },
  {
    "id": "image-combine",
    "faName": "ترکیب تصاویر",
    "enName": "Image Combiner",
    "description": "کنار هم گذاشتن چند تصویر به‌صورت افقی یا عمودی.",
    "category": "image",
    "icon": "image",
    "keywords": [
      "ترکیب عکس",
      "ادغام تصویر",
      "کلاژ",
      "combine"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "حداقل دو تصویر انتخاب کرده و جهت چیدمان را تعیین کنید.",
    "relatedIds": [
      "images-to-pdf",
      "image-resize"
    ]
  },
  {
    "id": "image-palette",
    "faName": "استخراج رنگ‌های تصویر",
    "enName": "Image Color Extractor",
    "description": "شناسایی ۶ رنگ غالب تصویر همراه با کدهای HEX و RGB.",
    "category": "image",
    "icon": "image",
    "keywords": [
      "پالت رنگ",
      "استخراج رنگ",
      "رنگ عکس"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "تصویر را انتخاب کنید تا رنگ‌های غالب استخراج شوند.",
    "relatedIds": [
      "design-image-color",
      "color-palette-gen"
    ]
  },
  {
    "id": "text-to-image",
    "faName": "ساخت تصویر از متن",
    "enName": "Text to Image Card",
    "description": "تبدیل متن فارسی یا انگلیسی به کارت تصویری گرادیان PNG.",
    "category": "image",
    "icon": "image",
    "keywords": [
      "متن به عکس",
      "کارت نوشته",
      "استوری"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن، رنگ‌های گرادیان و ابعاد را تنظیم کنید.",
    "relatedIds": [
      "image-watermark",
      "gradient-gen"
    ]
  },
  {
    "id": "pdf-merge",
    "faName": "ادغام PDF",
    "enName": "PDF Merger",
    "description": "ترکیب چند فایل PDF در یک سند واحد کاملاً آفلاین.",
    "category": "pdf",
    "icon": "pdf",
    "keywords": [
      "ادغام",
      "ترکیب",
      "pdf",
      "merge"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "حداقل دو فایل PDF انتخاب کنید تا به ترتیب ادغام شوند.",
    "popular": true,
    "recommended": true,
    "limitations": "فایل‌های رمزدار پیش از ادغام باید رمزگشایی شوند.",
    "relatedIds": [
      "pdf-split",
      "pdf-reorder-pages"
    ]
  },
  {
    "id": "pdf-split",
    "faName": "تقسیم PDF",
    "enName": "PDF Splitter",
    "description": "جداکردن بازه صفحات دلخواه از یک سند PDF.",
    "category": "pdf",
    "icon": "pdf",
    "keywords": [
      "تقسیم",
      "جداکردن",
      "pdf",
      "split"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "فایل PDF و بازه صفحات (مثال: 1-3, 5) را وارد کنید.",
    "popular": true,
    "relatedIds": [
      "pdf-extract-pages",
      "pdf-delete-pages"
    ]
  },
  {
    "id": "pdf-extract-pages",
    "faName": "استخراج صفحات PDF",
    "enName": "Extract PDF Pages",
    "description": "انتخاب و استخراج دقیق صفحات مشخص از PDF.",
    "category": "pdf",
    "icon": "pdf",
    "keywords": [
      "استخراج صفحه",
      "pdf",
      "extract"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "شماره صفحات مورد نظر را وارد کنید.",
    "relatedIds": [
      "pdf-split",
      "pdf-delete-pages"
    ]
  },
  {
    "id": "pdf-delete-pages",
    "faName": "حذف صفحات PDF",
    "enName": "Delete PDF Pages",
    "description": "حذف صفحات ناخواسته از سند PDF.",
    "category": "pdf",
    "icon": "pdf",
    "keywords": [
      "حذف صفحه",
      "pdf",
      "delete"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "شماره صفحات جهت حذف را وارد کنید.",
    "relatedIds": [
      "pdf-extract-pages",
      "pdf-reorder-pages"
    ]
  },
  {
    "id": "pdf-rotate-pages",
    "faName": "چرخاندن صفحات PDF",
    "enName": "Rotate PDF Pages",
    "description": "چرخش ۹۰، ۱۸۰ یا ۲۷۰ درجه کل سند یا صفحات انتخابی.",
    "category": "pdf",
    "icon": "pdf",
    "keywords": [
      "چرخش",
      "pdf",
      "rotate"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "زاویه چرخش و صفحات هدف را مشخص کنید.",
    "relatedIds": [
      "pdf-reorder-pages",
      "pdf-page-numbers"
    ]
  },
  {
    "id": "pdf-reorder-pages",
    "faName": "جابه‌جایی صفحات PDF",
    "enName": "Reorder PDF Pages",
    "description": "چیدمان مجدد ترتیب صفحات PDF یا معکوس‌کردن کامل آن.",
    "category": "pdf",
    "icon": "pdf",
    "keywords": [
      "جابجایی",
      "مرتب سازی صفحه",
      "pdf",
      "reorder"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "ترتیب جدید (مثال: 3, 1, 2) یا reverse را وارد کنید.",
    "relatedIds": [
      "pdf-merge",
      "pdf-delete-pages"
    ]
  },
  {
    "id": "pdf-extract-images",
    "faName": "استخراج تصاویر PDF",
    "enName": "Extract Images from PDF",
    "description": "استخراج جریان‌های تصویری JPEG جاسازی‌شده در PDF.",
    "category": "pdf",
    "icon": "pdf",
    "keywords": [
      "استخراج عکس",
      "تصاویر pdf",
      "extract images"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "فایل PDF را انتخاب کنید تا تصاویر JPEG آن استخراج شوند.",
    "limitations": "تصاویر استاندارد DCTDecode (JPEG) جاسازی‌شده استخراج می‌شوند.",
    "relatedIds": [
      "images-to-pdf",
      "pdf-compress"
    ]
  },
  {
    "id": "pdf-compress",
    "faName": "بهینه‌سازی و فشرده‌سازی PDF",
    "enName": "PDF Optimizer",
    "description": "بازسازی ساختار PDF با Object Streams و حذف ابرداده‌های اضافی.",
    "category": "pdf",
    "icon": "pdf",
    "keywords": [
      "فشرده سازی pdf",
      "کم حجم",
      "بهینه سازی"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "فایل PDF را بارگذاری کنید تا بهینه‌سازی ساختاری انجام شود.",
    "limitations": "فشرده‌سازی ساختاری بدون افت کیفیت است.",
    "relatedIds": [
      "pdf-merge",
      "image-compress"
    ]
  },
  {
    "id": "images-to-pdf",
    "faName": "تبدیل تصاویر به PDF",
    "enName": "Images to PDF",
    "description": "تبدیل یک یا چند تصویر PNG/JPG/WebP به سند PDF چندصفحه‌ای.",
    "category": "pdf",
    "icon": "pdf",
    "keywords": [
      "عکس به pdf",
      "تصویر به پی دی اف",
      "images to pdf"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "تصاویر و اندازه صفحه (A4 یا هم‌اندازه تصویر) را انتخاب کنید.",
    "popular": true,
    "relatedIds": [
      "pdf-merge",
      "text-to-pdf"
    ]
  },
  {
    "id": "text-to-pdf",
    "faName": "تبدیل متن به PDF",
    "enName": "Text to PDF",
    "description": "تولید سند PDF با پشتیبانی کامل از خط فارسی و چیدمان راست‌به‌چپ.",
    "category": "pdf",
    "icon": "pdf",
    "keywords": [
      "متن به pdf",
      "فارسی به پی دی اف",
      "text to pdf"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "عنوان و متن فارسی/انگلیسی را وارد کنید.",
    "popular": true,
    "relatedIds": [
      "images-to-pdf",
      "pdf-page-numbers"
    ]
  },
  {
    "id": "pdf-page-numbers",
    "faName": "افزودن شماره صفحه PDF",
    "enName": "Add PDF Page Numbers",
    "description": "درج خودکار شماره صفحه در پایین یا بالای تمام صفحات PDF.",
    "category": "pdf",
    "icon": "pdf",
    "keywords": [
      "شماره صفحه",
      "صفحه بندی",
      "pdf"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "فایل PDF، موقعیت و شماره شروع را تنظیم کنید.",
    "relatedIds": [
      "pdf-merge",
      "pdf-rotate-pages"
    ]
  },
  {
    "id": "percent-calc",
    "faName": "محاسبه درصد",
    "enName": "Percentage Calculator",
    "description": "محاسبه X درصد از Y، نسبت درصدی و درصد تغییرات.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "درصد",
      "percent",
      "تغییر درصد"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "نوع محاسبه و دو عدد ورودی را وارد کنید.",
    "popular": true,
    "relatedIds": [
      "discount-calc",
      "price-increase-calc"
    ]
  },
  {
    "id": "discount-calc",
    "faName": "محاسبه تخفیف",
    "enName": "Discount Calculator",
    "description": "محاسبه قیمت نهایی پس از تخفیف و میزان سود خریدار.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "تخفیف",
      "قیمت",
      "خرید",
      "discount"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "قیمت اولیه و درصد تخفیف را وارد کنید.",
    "popular": true,
    "relatedIds": [
      "percent-calc",
      "tax-calc"
    ]
  },
  {
    "id": "price-increase-calc",
    "faName": "محاسبه افزایش قیمت",
    "enName": "Price Increase Calculator",
    "description": "محاسبه قیمت جدید پس از اعمال درصد افزایش.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "افزایش قیمت",
      "تورم",
      "رشد قیمت"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "قیمت اولیه و درصد افزایش را وارد کنید.",
    "relatedIds": [
      "discount-calc",
      "profit-calc"
    ]
  },
  {
    "id": "mean-calc",
    "faName": "محاسبه میانگین",
    "enName": "Mean Calculator",
    "description": "محاسبه میانگین حسابی، مجموع، کمینه و بیشینه اعداد.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "میانگین",
      "معدل",
      "آمار",
      "mean"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "اعداد را با فاصله یا ویرگول وارد کنید.",
    "relatedIds": [
      "median-calc",
      "stddev-calc"
    ]
  },
  {
    "id": "median-calc",
    "faName": "محاسبه میانه",
    "enName": "Median Calculator",
    "description": "محاسبه میانه، نما (Mode) و دامنه تغییرات.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "میانه",
      "آمار",
      "مد",
      "median"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "فهرست اعداد را وارد کنید.",
    "relatedIds": [
      "mean-calc",
      "stddev-calc"
    ]
  },
  {
    "id": "stddev-calc",
    "faName": "محاسبه انحراف معیار",
    "enName": "Standard Deviation",
    "description": "محاسبه انحراف معیار و واریانس جامعه و نمونه.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "انحراف معیار",
      "واریانس",
      "آمار"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "حداقل دو عدد وارد کنید.",
    "relatedIds": [
      "mean-calc",
      "median-calc"
    ]
  },
  {
    "id": "profit-calc",
    "faName": "محاسبه سود",
    "enName": "Profit & Margin Calculator",
    "description": "محاسبه سود خالص، حاشیه سود (Margin) و Markup.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "سود",
      "حاشیه سود",
      "فروش",
      "profit"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "قیمت خرید و قیمت فروش را وارد کنید.",
    "relatedIds": [
      "tax-calc",
      "price-increase-calc"
    ]
  },
  {
    "id": "tax-calc",
    "faName": "محاسبه مالیات",
    "enName": "Tax & VAT Calculator",
    "description": "افزودن یا استخراج مالیات بر ارزش افزوده از مبلغ.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "مالیات",
      "ارزش افزوده",
      "vat",
      "tax"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "مبلغ، نرخ مالیات و حالت محاسبه را انتخاب کنید.",
    "relatedIds": [
      "discount-calc",
      "profit-calc"
    ]
  },
  {
    "id": "split-bill-calc",
    "faName": "محاسبه سهم هر نفر",
    "enName": "Bill Splitter",
    "description": "تقسیم سریع صورتحساب بین نفرات همراه با سرویس/انعام.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "سهم",
      "دنگ",
      "صورتحساب",
      "split"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "مبلغ کل و تعداد نفرات را وارد کنید.",
    "relatedIds": [
      "expense-splitter",
      "percent-calc"
    ]
  },
  {
    "id": "ratio-calc",
    "faName": "محاسبه نسبت",
    "enName": "Ratio Calculator",
    "description": "ساده‌سازی نسبت دو عدد و محاسبه مقدار متناسب.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "نسبت",
      "تناسب",
      "ابعاد",
      "ratio"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "دو عدد نسبت و مقدار اختیاری سوم را وارد کنید.",
    "relatedIds": [
      "percent-calc",
      "image-resize"
    ]
  },
  {
    "id": "loan-installment-calc",
    "faName": "محاسبه اقساط وام",
    "enName": "Loan Installment Calculator",
    "description": "محاسبه قسط ماهانه، کل سود بانکی و مجموع بازپرداخت وام.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "وام",
      "قسط",
      "اقساط",
      "بانک",
      "loan"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "مبلغ وام، نرخ سود سالانه و مدت به ماه را وارد کنید.",
    "popular": true,
    "recommended": true,
    "relatedIds": [
      "interest-calc",
      "percent-calc"
    ]
  },
  {
    "id": "interest-calc",
    "faName": "محاسبه بهره",
    "enName": "Interest Calculator",
    "description": "محاسبه سود ساده و سود مرکب سرمایه‌گذاری.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "بهره",
      "سود مرکب",
      "سپرده",
      "interest"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "سرمایه، نرخ، مدت و نوع سود را وارد کنید.",
    "relatedIds": [
      "loan-installment-calc",
      "profit-calc"
    ]
  },
  {
    "id": "area-calc",
    "faName": "محاسبه مساحت",
    "enName": "Area Calculator",
    "description": "محاسبه مساحت و محیط مربع، مستطیل، دایره و مثلث.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "مساحت",
      "هندسه",
      "دایره",
      "area"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "شکل هندسی و ابعاد را وارد کنید.",
    "relatedIds": [
      "volume-calc",
      "unit-area"
    ]
  },
  {
    "id": "volume-calc",
    "faName": "محاسبه حجم",
    "enName": "Volume Calculator",
    "description": "محاسبه حجم مکعب، مکعب‌مستطیل، کره، استوانه و مخروط.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "حجم",
      "هندسه",
      "استوانه",
      "volume"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "جسم هندسی و ابعاد آن را وارد کنید.",
    "relatedIds": [
      "area-calc",
      "unit-volume"
    ]
  },
  {
    "id": "scientific-calc",
    "faName": "ماشین‌حساب علمی",
    "enName": "Scientific Calculator",
    "description": "ماشین‌حساب مهندسی با تجزیه‌گر ریاضی امن (بدون eval) و توابع مثلثاتی.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "ماشین حساب",
      "علمی",
      "calculator",
      "sin"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "عبارت ریاضی را وارد کنید یا از کلیدها استفاده نمایید.",
    "popular": true,
    "relatedIds": [
      "percent-calc",
      "random-number"
    ]
  },
  {
    "id": "random-number",
    "faName": "تولید عدد تصادفی",
    "enName": "Random Number Generator",
    "description": "تولید اعداد تصادفی امن در بازه دلخواه با گزینه بدون تکرار.",
    "category": "math",
    "icon": "calc",
    "keywords": [
      "تصادفی",
      "رندوم",
      "قرعه کشی",
      "random"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "حداقل، حداکثر و تعداد اعداد را مشخص کنید.",
    "relatedIds": [
      "random-id-gen",
      "scientific-calc"
    ]
  },
  {
    "id": "gregorian-to-jalali",
    "faName": "تبدیل تاریخ میلادی به شمسی",
    "enName": "Gregorian to Jalali",
    "description": "تبدیل دقیق تاریخ میلادی به شمسی با کتابخانه استاندارد jalaali-js.",
    "category": "datetime",
    "icon": "calendar",
    "keywords": [
      "تاریخ",
      "شمسی",
      "میلادی",
      "jalali",
      "shamsi"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "تاریخ میلادی را انتخاب کنید تا معادل دقیق شمسی نمایش داده شود.",
    "popular": true,
    "recommended": true,
    "relatedIds": [
      "jalali-to-gregorian",
      "jalali-calendar"
    ]
  },
  {
    "id": "jalali-to-gregorian",
    "faName": "تبدیل تاریخ شمسی به میلادی",
    "enName": "Jalali to Gregorian",
    "description": "تبدیل دقیق تاریخ شمسی به میلادی همراه با اعتبارسنجی کبیسه.",
    "category": "datetime",
    "icon": "calendar",
    "keywords": [
      "شمسی به میلادی",
      "تبدیل تاریخ",
      "کبیسه",
      "jalali"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "سال، ماه و روز شمسی را وارد کنید.",
    "popular": true,
    "relatedIds": [
      "gregorian-to-jalali",
      "age-calculator"
    ]
  },
  {
    "id": "date-diff",
    "faName": "اختلاف دو تاریخ",
    "enName": "Date Difference",
    "description": "محاسبه فاصله دقیق میان دو تاریخ بر حسب روز، هفته و ماه.",
    "category": "datetime",
    "icon": "calendar",
    "keywords": [
      "اختلاف تاریخ",
      "فاصله زمانی",
      "تعداد روز"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "تاریخ شروع و پایان را انتخاب کنید.",
    "relatedIds": [
      "days-remaining",
      "age-calculator"
    ]
  },
  {
    "id": "days-remaining",
    "faName": "محاسبه روزهای باقی‌مانده",
    "enName": "Days Remaining",
    "description": "محاسبه تعداد روزهای باقی‌مانده تا تاریخ هدف همراه با معادل شمسی.",
    "category": "datetime",
    "icon": "calendar",
    "keywords": [
      "روز باقی مانده",
      "شمارش روز",
      "موعد"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "تاریخ هدف را انتخاب کنید.",
    "relatedIds": [
      "countdown-tool",
      "date-diff"
    ]
  },
  {
    "id": "age-calculator",
    "faName": "محاسبه سن دقیق",
    "enName": "Age Calculator",
    "description": "محاسبه سن دقیق شمسی بر حسب سال، ماه، روز و روز هفته تولد.",
    "category": "datetime",
    "icon": "calendar",
    "keywords": [
      "سن",
      "تولد",
      "محاسبه سن",
      "age"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "تاریخ تولد شمسی خود را وارد کنید.",
    "popular": true,
    "relatedIds": [
      "jalali-to-gregorian",
      "date-diff"
    ]
  },
  {
    "id": "timestamp-tool",
    "faName": "تبدیل Timestamp",
    "enName": "Unix Timestamp Tool",
    "description": "تبدیل Unix Timestamp به تاریخ شمسی و میلادی.",
    "category": "datetime",
    "icon": "calendar",
    "keywords": [
      "تایم استمپ",
      "timestamp",
      "unix"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "عدد Timestamp را وارد کنید یا برای زمان فعلی خالی بگذارید.",
    "relatedIds": [
      "dev-timestamp-converter",
      "world-clock"
    ]
  },
  {
    "id": "world-clock",
    "faName": "ساعت جهانی",
    "enName": "World Clock",
    "description": "نمایش زنده ساعت شهرهای مهم جهان (تهران، برلین، لندن، نیویورک و...).",
    "category": "datetime",
    "icon": "calendar",
    "keywords": [
      "ساعت جهانی",
      "منطقه زمانی",
      "تهران",
      "timezone"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "ساعت زنده شهرهای منتخب به‌طور خودکار به‌روزرسانی می‌شود.",
    "relatedIds": [
      "time-converter",
      "timer-tool"
    ]
  },
  {
    "id": "timer-tool",
    "faName": "تایمر",
    "enName": "Timer",
    "description": "زمان‌سنج معکوس با شروع، توقف، بازنشانی و هشدار صوتی آفلاین.",
    "category": "datetime",
    "icon": "calendar",
    "keywords": [
      "تایمر",
      "زمان سنج",
      "آلارم",
      "timer"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "دقیقه و ثانیه را تنظیم کرده و شروع را بزنید.",
    "relatedIds": [
      "stopwatch-tool",
      "pomodoro"
    ]
  },
  {
    "id": "stopwatch-tool",
    "faName": "کرنومتر",
    "enName": "Stopwatch",
    "description": "کرنومتر با دقت صدم ثانیه همراه با ثبت دورها (Lap).",
    "category": "datetime",
    "icon": "calendar",
    "keywords": [
      "کرنومتر",
      "ثانیه شمار",
      "stopwatch",
      "lap"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "برای شروع اندازه‌گیری و ثبت دورها از دکمه‌ها استفاده کنید.",
    "relatedIds": [
      "timer-tool",
      "pomodoro"
    ]
  },
  {
    "id": "countdown-tool",
    "faName": "شمارش معکوس",
    "enName": "Live Countdown",
    "description": "شمارش معکوس زنده (روز، ساعت، دقیقه، ثانیه) تا تاریخ هدف.",
    "category": "datetime",
    "icon": "calendar",
    "keywords": [
      "شمارش معکوس",
      "رویداد",
      "countdown"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "تاریخ و ساعت رویداد هدف را انتخاب کنید.",
    "relatedIds": [
      "days-remaining",
      "timer-tool"
    ]
  },
  {
    "id": "jalali-calendar",
    "faName": "تقویم شمسی",
    "enName": "Jalali Calendar",
    "description": "تقویم کامل ماهانه هجری شمسی با نمایش معادل میلادی هر روز.",
    "category": "datetime",
    "icon": "calendar",
    "keywords": [
      "تقویم",
      "شمسی",
      "ماه",
      "calendar"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "روی هر روز کلیک کنید تا معادل دقیق میلادی آن نمایش داده شود.",
    "popular": true,
    "recommended": true,
    "relatedIds": [
      "gregorian-to-jalali",
      "jalali-to-gregorian"
    ]
  },
  {
    "id": "time-converter",
    "faName": "تبدیل واحد زمان",
    "enName": "Time Unit Converter",
    "description": "تبدیل میلی‌ثانیه، ثانیه، دقیقه، ساعت، روز و هفته.",
    "category": "datetime",
    "icon": "calendar",
    "keywords": [
      "تبدیل زمان",
      "ساعت به دقیقه",
      "ثانیه"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "مقدار عددی و واحد مبدأ را انتخاب کنید.",
    "relatedIds": [
      "unit-time",
      "world-clock"
    ]
  },
  {
    "id": "color-picker",
    "faName": "انتخاب رنگ",
    "enName": "Color Picker",
    "description": "انتخابگر رنگ با نمایش HEX، RGB، HSL و طیف سایه‌روشن.",
    "category": "design",
    "icon": "palette",
    "keywords": [
      "رنگ",
      "انتخاب رنگ",
      "color picker",
      "hex"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "رنگ مورد نظر را انتخاب کنید.",
    "popular": true,
    "relatedIds": [
      "color-palette-gen",
      "contrast-checker"
    ]
  },
  {
    "id": "hex-to-rgb",
    "faName": "تبدیل HEX به RGB",
    "enName": "HEX to RGB",
    "description": "تبدیل کد رنگ HEX به RGB و RGBA.",
    "category": "design",
    "icon": "palette",
    "keywords": [
      "hex",
      "rgb",
      "رنگ"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "کد رنگ HEX را وارد کنید (مثال: #6D5DFC).",
    "relatedIds": [
      "rgb-to-hsl",
      "dev-color-converter"
    ]
  },
  {
    "id": "rgb-to-hsl",
    "faName": "تبدیل RGB به HSL",
    "enName": "RGB to HSL",
    "description": "تبدیل مقادیر RGB به فضای رنگی HSL و HEX.",
    "category": "design",
    "icon": "palette",
    "keywords": [
      "rgb",
      "hsl",
      "رنگ"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "مقادیر R، G و B را بین ۰ تا ۲۵۵ وارد کنید.",
    "relatedIds": [
      "hex-to-rgb",
      "color-picker"
    ]
  },
  {
    "id": "color-palette-gen",
    "faName": "ساخت پالت رنگ",
    "enName": "Color Palette Generator",
    "description": "تولید پالت‌های هارمونیک (آنالوگ، مکمل، سه‌گانه، تک‌رنگ) و متغیر CSS.",
    "category": "design",
    "icon": "palette",
    "keywords": [
      "پالت",
      "هارمونی رنگ",
      "palette"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "رنگ پایه و الگوی هارمونی را انتخاب کنید.",
    "popular": true,
    "relatedIds": [
      "color-picker",
      "gradient-gen"
    ]
  },
  {
    "id": "gradient-gen",
    "faName": "ساخت گرادیان CSS",
    "enName": "CSS Gradient Generator",
    "description": "ساخت بصری گرادیان خطی و شعاعی با پیش‌نمایش زنده و کپی CSS.",
    "category": "design",
    "icon": "palette",
    "keywords": [
      "گرادیان",
      "طیف رنگی",
      "css",
      "gradient"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "رنگ‌ها و زاویه را تغییر دهید و کد CSS را کپی کنید.",
    "popular": true,
    "relatedIds": [
      "box-shadow-gen",
      "border-radius-gen"
    ]
  },
  {
    "id": "box-shadow-gen",
    "faName": "تولید Box Shadow",
    "enName": "Box Shadow Generator",
    "description": "طراحی بصری سایه نرم CSS با پیش‌نمایش زنده.",
    "category": "design",
    "icon": "palette",
    "keywords": [
      "سایه",
      "box shadow",
      "css"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "لغزنده‌های سایه را تنظیم و کد CSS را کپی کنید.",
    "relatedIds": [
      "border-radius-gen",
      "gradient-gen"
    ]
  },
  {
    "id": "border-radius-gen",
    "faName": "تولید Border Radius",
    "enName": "Border Radius Generator",
    "description": "تنظیم مستقل گردی هر چهار گوشه المان با خروجی CSS.",
    "category": "design",
    "icon": "palette",
    "keywords": [
      "گوشه گرد",
      "border radius",
      "css"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "شعاع چهار گوشه را تنظیم کنید.",
    "relatedIds": [
      "box-shadow-gen",
      "css-snippet-gen"
    ]
  },
  {
    "id": "css-snippet-gen",
    "faName": "تولید کد CSS",
    "enName": "CSS UI Snippet Generator",
    "description": "تولید کد آماده کارت مدرن، Glassmorphism و دکمه گرادیان.",
    "category": "design",
    "icon": "palette",
    "keywords": [
      "کد css",
      "glassmorphism",
      "دکمه",
      "کارت"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "سبک المان و رنگ پایه را انتخاب کنید.",
    "relatedIds": [
      "box-shadow-gen",
      "css-formatter"
    ]
  },
  {
    "id": "contrast-checker",
    "faName": "بررسی کنتراست رنگ",
    "enName": "WCAG Contrast Checker",
    "description": "محاسبه نسبت کنتراست متن و پس‌زمینه مطابق استاندارد WCAG 2.1.",
    "category": "design",
    "icon": "palette",
    "keywords": [
      "کنتراست",
      "دسترس پذیری",
      "wcag",
      "contrast"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "رنگ متن و پس‌زمینه را انتخاب کنید.",
    "recommended": true,
    "relatedIds": [
      "color-picker",
      "color-palette-gen"
    ]
  },
  {
    "id": "random-color",
    "faName": "انتخاب رنگ تصادفی",
    "enName": "Random Color Generator",
    "description": "تولید پالت رنگ‌های تصادفی با کد HEX و RGB.",
    "category": "design",
    "icon": "palette",
    "keywords": [
      "رنگ تصادفی",
      "ایده رنگ",
      "random color"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "تعداد رنگ‌ها را مشخص کرده و اجرا کنید.",
    "relatedIds": [
      "color-palette-gen",
      "color-picker"
    ]
  },
  {
    "id": "design-image-color",
    "faName": "استخراج رنگ از تصویر",
    "enName": "Design Color Extractor",
    "description": "استخراج پالت رنگ و CSS Variables از هر تصویر.",
    "category": "design",
    "icon": "palette",
    "keywords": [
      "رنگ عکس",
      "پالت تصویر",
      "extract color"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "تصویر را انتخاب کنید تا متغیرهای CSS ساخته شوند.",
    "relatedIds": [
      "image-palette",
      "color-palette-gen"
    ]
  },
  {
    "id": "unit-length",
    "faName": "تبدیل واحد طول",
    "enName": "Length Converter",
    "description": "تبدیل میلی‌متر، سانتی‌متر، متر، کیلومتر، اینچ، فوت، یارد و مایل.",
    "category": "convert",
    "icon": "convert",
    "keywords": [
      "طول",
      "متر",
      "اینچ",
      "فوت",
      "length"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "مقدار و واحد مبدأ را وارد کنید.",
    "popular": true,
    "relatedIds": [
      "unit-area",
      "unit-speed"
    ]
  },
  {
    "id": "unit-weight",
    "faName": "تبدیل واحد وزن",
    "enName": "Weight Converter",
    "description": "تبدیل میلی‌گرم، گرم، کیلوگرم، تن، اونس، پوند و مثقال.",
    "category": "convert",
    "icon": "convert",
    "keywords": [
      "وزن",
      "جرم",
      "کیلوگرم",
      "پوند",
      "مثقال"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "مقدار و واحد وزن را انتخاب کنید.",
    "relatedIds": [
      "unit-volume",
      "unit-length"
    ]
  },
  {
    "id": "unit-temperature",
    "faName": "تبدیل دما",
    "enName": "Temperature Converter",
    "description": "تبدیل سلسیوس (°C)، فارنهایت (°F) و کلوین (K).",
    "category": "convert",
    "icon": "convert",
    "keywords": [
      "دما",
      "سلسیوس",
      "فارنهایت",
      "کلوین"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "مقدار دما و مقیاس مبدأ را وارد کنید.",
    "relatedIds": [
      "unit-speed",
      "unit-length"
    ]
  },
  {
    "id": "unit-volume",
    "faName": "تبدیل حجم",
    "enName": "Volume Converter",
    "description": "تبدیل میلی‌لیتر، لیتر، متر مکعب، گالن، پیمانه و قاشق.",
    "category": "convert",
    "icon": "convert",
    "keywords": [
      "حجم",
      "لیتر",
      "گالن",
      "volume"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "مقدار حجم و واحد مبدأ را انتخاب کنید.",
    "relatedIds": [
      "volume-calc",
      "unit-weight"
    ]
  },
  {
    "id": "unit-area",
    "faName": "تبدیل مساحت",
    "enName": "Area Converter",
    "description": "تبدیل متر مربع، هکتار، کیلومتر مربع، فوت مربع و جریب.",
    "category": "convert",
    "icon": "convert",
    "keywords": [
      "مساحت",
      "هکتار",
      "متر مربع",
      "area"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "مقدار مساحت و واحد مبدأ را وارد کنید.",
    "relatedIds": [
      "area-calc",
      "unit-length"
    ]
  },
  {
    "id": "unit-speed",
    "faName": "تبدیل سرعت",
    "enName": "Speed Converter",
    "description": "تبدیل km/h، m/s، mph و گره دریایی (Knot).",
    "category": "convert",
    "icon": "convert",
    "keywords": [
      "سرعت",
      "کیلومتر",
      "مایل",
      "speed"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "مقدار سرعت و واحد مبدأ را انتخاب کنید.",
    "relatedIds": [
      "unit-length",
      "unit-time"
    ]
  },
  {
    "id": "unit-time",
    "faName": "تبدیل زمان",
    "enName": "Time Converter",
    "description": "تبدیل میلی‌ثانیه، ثانیه، دقیقه، ساعت، روز، هفته و سال.",
    "category": "convert",
    "icon": "convert",
    "keywords": [
      "زمان",
      "ساعت",
      "دقیقه",
      "time"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "مقدار زمان و واحد مبدأ را وارد کنید.",
    "relatedIds": [
      "time-converter",
      "date-diff"
    ]
  },
  {
    "id": "unit-digital-data",
    "faName": "تبدیل داده‌های دیجیتال",
    "enName": "Digital Storage Converter",
    "description": "تبدیل بیت، بایت، KB، MB، GB و TB.",
    "category": "convert",
    "icon": "convert",
    "keywords": [
      "بایت",
      "مگابایت",
      "گیگابایت",
      "حجم فایل"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "مقدار حجم داده و واحد آن را انتخاب کنید.",
    "popular": true,
    "relatedIds": [
      "image-compress",
      "file-sha256"
    ]
  },
  {
    "id": "csv-to-json",
    "faName": "تبدیل CSV به JSON",
    "enName": "CSV to JSON",
    "description": "تبدیل داده‌های جدولی CSV مطابق RFC 4180 به آرایه JSON.",
    "category": "convert",
    "icon": "convert",
    "keywords": [
      "csv",
      "json",
      "اکسل",
      "جدول"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "داده CSV را وارد کنید (سطر اول عنوان ستون‌هاست).",
    "popular": true,
    "relatedIds": [
      "json-to-csv",
      "json-formatter"
    ]
  },
  {
    "id": "json-to-csv",
    "faName": "تبدیل JSON به CSV",
    "enName": "JSON to CSV",
    "description": "تبدیل آرایه اشیای JSON به CSV سازگار با اکسل فارسی همراه با دانلود.",
    "category": "convert",
    "icon": "convert",
    "keywords": [
      "json",
      "csv",
      "اکسل",
      "خروجی"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "آرایه JSON معتبر وارد کنید.",
    "relatedIds": [
      "csv-to-json",
      "json-validator"
    ]
  },
  {
    "id": "text-to-html",
    "faName": "تبدیل متن به HTML",
    "enName": "Text to HTML",
    "description": "تبدیل ایمن متن ساده به پاراگراف‌ها و خطوط HTML.",
    "category": "convert",
    "icon": "convert",
    "keywords": [
      "متن به html",
      "پاراگراف",
      "html"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن ساده را وارد کنید.",
    "relatedIds": [
      "html-to-text",
      "html-entity-encoder"
    ]
  },
  {
    "id": "html-to-text",
    "faName": "تبدیل HTML به متن",
    "enName": "HTML to Plain Text",
    "description": "حذف تگ‌ها و اسکریپت‌های HTML و استخراج متن خالص به‌صورت امن.",
    "category": "convert",
    "icon": "convert",
    "keywords": [
      "html به متن",
      "حذف تگ",
      "plain text"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "کد HTML را وارد کنید.",
    "relatedIds": [
      "text-to-html",
      "html-entity-decoder"
    ]
  },
  {
    "id": "flashcards",
    "faName": "فلش‌کارت",
    "enName": "Flashcards",
    "description": "ساخت و مرور کارت‌های آموزشی دوطرفه با ذخیره محلی و خروجی JSON.",
    "category": "study",
    "icon": "study",
    "keywords": [
      "فلش کارت",
      "مرور",
      "یادگیری",
      "flashcard"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "کارت جدید اضافه کنید و برای دیدن پاسخ روی کارت کلیک نمایید.",
    "popular": true,
    "recommended": true,
    "relatedIds": [
      "spaced-repetition",
      "vocab-notebook"
    ]
  },
  {
    "id": "pomodoro",
    "faName": "تایمر پومودورو",
    "enName": "Pomodoro Timer",
    "description": "مدیریت تمرکز با تکنیک پومودورو (۲۵/۵/۱۵ دقیقه) و ثبت آمار محلی.",
    "category": "study",
    "icon": "study",
    "keywords": [
      "پومودورو",
      "تمرکز",
      "مطالعه",
      "pomodoro"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "حالت تمرکز یا استراحت را انتخاب و شروع را بزنید.",
    "popular": true,
    "relatedIds": [
      "timer-tool",
      "study-planner"
    ]
  },
  {
    "id": "quick-notes",
    "faName": "یادداشت سریع",
    "enName": "Quick Notes",
    "description": "دفترچه یادداشت آفلاین با ذخیره خودکار محلی و خروجی Markdown.",
    "category": "study",
    "icon": "study",
    "keywords": [
      "یادداشت",
      "نت",
      "دفترچه",
      "notes"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "یادداشت بنویسید؛ ذخیره خودکار روی دستگاه انجام می‌شود.",
    "relatedIds": [
      "study-planner",
      "reading-list"
    ]
  },
  {
    "id": "study-planner",
    "faName": "برنامه‌ریز مطالعه",
    "enName": "Study Planner",
    "description": "برنامه‌ریزی دروس، مدت زمان مطالعه و درصد پیشرفت روزانه.",
    "category": "study",
    "icon": "study",
    "keywords": [
      "برنامه مطالعه",
      "درس",
      "برنامه ریزی",
      "planner"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "عنوان درس و مدت مطالعه را ثبت کنید.",
    "relatedIds": [
      "pomodoro",
      "reading-list"
    ]
  },
  {
    "id": "question-generator",
    "faName": "تولید سؤال از متن",
    "enName": "Offline Quiz Generator",
    "description": "ساخت خودکار سؤالات جای‌خالی و پاسخ‌نامه از متن درسی کاملاً آفلاین.",
    "category": "study",
    "icon": "study",
    "keywords": [
      "سوال",
      "آزمون",
      "کوییز",
      "جای خالی"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "چند جمله آموزشی وارد کنید تا آزمون تمرینی تولید شود.",
    "limitations": "تولید سؤال به‌صورت الگوریتمی آفلاین انجام می‌شود (بدون سرور هوش مصنوعی).",
    "relatedIds": [
      "flashcards",
      "keyword-extractor"
    ]
  },
  {
    "id": "reading-list",
    "faName": "مدیریت فهرست مطالعه",
    "enName": "Reading List",
    "description": "مدیریت کتاب‌ها و مقالات با تغییر وضعیت مطالعه و ذخیره محلی.",
    "category": "study",
    "icon": "study",
    "keywords": [
      "کتاب",
      "مطالعه",
      "فهرست کتاب"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "نام کتاب یا مقاله را ثبت و وضعیت آن را به‌روز کنید.",
    "relatedIds": [
      "study-planner",
      "quick-notes"
    ]
  },
  {
    "id": "vocab-notebook",
    "faName": "دفترچه واژگان",
    "enName": "Vocabulary Notebook",
    "description": "ذخیره واژگان، معنی و مثال کاربردی با جست‌وجو و خروجی CSV.",
    "category": "study",
    "icon": "study",
    "keywords": [
      "واژگان",
      "لغت",
      "زبان",
      "vocabulary"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "واژه، معنی و مثال را ثبت کنید.",
    "recommended": true,
    "relatedIds": [
      "flashcards",
      "spaced-repetition"
    ]
  },
  {
    "id": "spaced-repetition",
    "faName": "مرور فاصله‌دار (SM-2)",
    "enName": "Spaced Repetition",
    "description": "زمان‌بندی علمی مرور کارت‌ها با الگوریتم SM-2.",
    "category": "study",
    "icon": "study",
    "keywords": [
      "مرور فاصله دار",
      "لایتنر",
      "sm2"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "کارت اضافه کنید و پس از مشاهده پاسخ، سطح دشواری یادآوری را ثبت کنید.",
    "relatedIds": [
      "flashcards",
      "vocab-notebook"
    ]
  },
  {
    "id": "qr-code-maker",
    "faName": "ساخت QR Code",
    "enName": "QR Code Maker",
    "description": "تولید کد QR رنگی با دانلود PNG و SVG برداری.",
    "category": "security",
    "icon": "shield",
    "keywords": [
      "qr",
      "کیوآر",
      "رمزینه",
      "qrcode"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "لینک یا متن را وارد کرده و رنگ و اندازه را تنظیم کنید.",
    "popular": true,
    "recommended": true,
    "relatedIds": [
      "barcode-maker",
      "dev-qr-generator"
    ]
  },
  {
    "id": "barcode-maker",
    "faName": "ساخت بارکد",
    "enName": "Barcode Maker",
    "description": "تولید بارکد استاندارد CODE128، EAN13 و CODE39 با دانلود SVG.",
    "category": "security",
    "icon": "shield",
    "keywords": [
      "بارکد",
      "barcode",
      "code128",
      "ean13"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "مقدار و فرمت بارکد را انتخاب کنید.",
    "relatedIds": [
      "qr-code-maker"
    ]
  },
  {
    "id": "password-gen",
    "faName": "تولید گذرواژه امن",
    "enName": "Secure Password Generator",
    "description": "ساخت گذرواژه رمزنگاری‌شده با نمایش آنتروپی و عدم ذخیره‌سازی.",
    "category": "security",
    "icon": "shield",
    "keywords": [
      "گذرواژه",
      "پسورد",
      "رمز عبور",
      "password"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "طول و نوع نویسه‌ها را تنظیم کنید.",
    "popular": true,
    "recommended": true,
    "relatedIds": [
      "password-strength",
      "dev-password-generator"
    ]
  },
  {
    "id": "password-strength",
    "faName": "ارزیابی قدرت گذرواژه",
    "enName": "Password Strength Analyzer",
    "description": "محاسبه آنتروپی (بیت) و توصیه‌های امنیتی کاملاً محلی.",
    "category": "security",
    "icon": "shield",
    "keywords": [
      "قدرت رمز",
      "امنیت پسورد",
      "آنتروپی"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "گذرواژه نمونه را وارد کنید تا بدون ارسال به اینترنت بررسی شود.",
    "relatedIds": [
      "password-gen",
      "hash-generator"
    ]
  },
  {
    "id": "file-sha256",
    "faName": "محاسبه SHA-256 فایل",
    "enName": "File SHA-256 Checksum",
    "description": "محاسبه اثر انگشت امنیتی فایل در Web Worker بدون آپلود و با امکان لغو.",
    "category": "security",
    "icon": "shield",
    "keywords": [
      "sha256",
      "checksum",
      "هش فایل",
      "اصالت فایل"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": true,
    "guide": "فایل را انتخاب کنید و در صورت تمایل هش مرجع را برای تطبیق وارد نمایید.",
    "popular": true,
    "limitations": "سقف حجم فایل ۱۰۰ مگابایت است.",
    "relatedIds": [
      "hash-generator",
      "unit-digital-data"
    ]
  },
  {
    "id": "random-id-gen",
    "faName": "ساخت شناسه تصادفی",
    "enName": "Random ID Generator",
    "description": "تولید شناسه‌های NanoID، Hex و عددی امن.",
    "category": "security",
    "icon": "shield",
    "keywords": [
      "شناسه",
      "آیدی",
      "nanoid",
      "hex"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "نوع شناسه، طول و تعداد را انتخاب کنید.",
    "relatedIds": [
      "uuid-generator",
      "password-gen"
    ]
  },
  {
    "id": "random-text-gen",
    "faName": "تولید متن تصادفی",
    "enName": "Random Text Generator",
    "description": "تولید جملات تصادفی فارسی یا انگلیسی برای آزمایش رابط کاربری.",
    "category": "security",
    "icon": "shield",
    "keywords": [
      "متن تصادفی",
      "نمونه متن",
      "random text"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "زبان و تعداد جملات را مشخص کنید.",
    "relatedIds": [
      "lorem-ipsum",
      "word-counter"
    ]
  },
  {
    "id": "persian-english-digits",
    "faName": "تبدیل اعداد فارسی و انگلیسی",
    "enName": "Persian/English Digits",
    "description": "تبدیل فوری ارقام فارسی، عربی و انگلیسی در کل متن.",
    "category": "security",
    "icon": "shield",
    "keywords": [
      "اعداد فارسی",
      "ارقام",
      "تبدیل عدد"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "متن و جهت تبدیل ارقام را انتخاب کنید.",
    "popular": true,
    "relatedIds": [
      "number-to-words",
      "text-cleaner"
    ]
  },
  {
    "id": "number-to-words",
    "faName": "تبدیل اعداد به حروف",
    "enName": "Number to Persian Words",
    "description": "تبدیل دقیق اعداد بزرگ (تا کوادریلیون) به حروف استاندارد فارسی با تومان/ریال.",
    "category": "security",
    "icon": "shield",
    "keywords": [
      "عدد به حروف",
      "چک",
      "تومان",
      "ریال"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "عدد صحیح را وارد کرده و واحد پولی اختیاری را برگزینید.",
    "popular": true,
    "recommended": true,
    "relatedIds": [
      "persian-english-digits",
      "loan-installment-calc"
    ]
  },
  {
    "id": "expense-splitter",
    "faName": "محاسبه هزینه و تقسیم مخارج",
    "enName": "Group Expense Splitter",
    "description": "تقسیم عادلانه مخارج گروهی و محاسبه کمترین تراکنش‌های تسویه‌حساب.",
    "category": "security",
    "icon": "shield",
    "keywords": [
      "دنگ",
      "مخارج",
      "هزینه گروهی",
      "تسویه حساب",
      "سفر"
    ],
    "status": "active",
    "offlineSupported": true,
    "heavyProcessing": false,
    "guide": "در هر خط «نام: مبلغ پرداختی» را وارد کنید.",
    "popular": true,
    "relatedIds": [
      "split-bill-calc",
      "mean-calc"
    ]
  }
];
