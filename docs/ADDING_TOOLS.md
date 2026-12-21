# راهنمای افزودن ابزار جدید به ابزارک

معماری ابزارک طوری طراحی شده است که برای افزودن ابزار جدید نیازی به تغییر در هسته (`CoreEngine` یا رابط کاربری) نیست.

## روش ۱: افزودن دائمی در یک دسته موجود

1. مشخصات ابزار (`ToolMeta`) را به آرایه `TOOL_CATALOG` در فایل `src/registry/catalog.ts` اضافه کنید:
   - فیلد `status` تا زمان تکمیل و تست ابزار می‌تواند `'draft'` باشد تا در فهرست کاربران نمایش داده نشود.
   - اگر ابزار نیازمند اینترنت است، حتماً `requiresInternet: true` و `offlineSupported: false` تنظیم کنید.
2. پیاده‌سازی ابزار (`ToolImplementation`) را با همان `id` در فایل دسته مربوطه (`src/tools/<category>/index.ts`) اضافه کنید.
   - برای ابزارهای فرم‌محور، آرایه `inputs` و تابع `execute(values, ctx)` را تعریف کنید.
   - برای ابزارهای تعاملی زنده، تابع `mount(container, ctx)` را پیاده‌سازی و در صورت داشتن تایمر، تابع cleanup برگردانید.
3. تست واحد ابزار را در پوشه `tests/` بنویسید و `npm test` را اجرا کنید.

## روش ۲: ثبت پویا در زمان اجرا (پلاگین)

```ts
engine.registry.registerTool({
  id: 'my-custom-tool',
  faName: 'ابزار جدید من',
  enName: 'My Custom Tool',
  description: 'توضیح کوتاه ابزار',
  category: 'text',
  icon: 'text',
  keywords: ['نمونه'],
  status: 'active',
  offlineSupported: true,
  heavyProcessing: false,
  guide: 'راهنمای کوتاه استفاده',
  inputs: [{ name: 'input', label: 'ورودی', type: 'text', required: true }],
  execute: ({ input }) => ({ kind: 'text', text: String(input).trim() }),
});
```
