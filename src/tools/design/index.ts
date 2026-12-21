import type { ToolImplementation } from '../../types/tool';
import { AbzarakError } from '../../errors/errorHandler';
import { hexToRgbValues, rgbToHslValues } from '../dev/index';
import { extractDominantColors } from '../image/index';
import { formatFaNumber, toPersianDigits } from '../../i18n/fa';

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360, sat = Math.max(0, Math.min(100, s)) / 100, lig = Math.max(0, Math.min(100, l)) / 100;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    return Math.round(255 * (lig - a * Math.max(Math.min(k - 3, 9 - k, 1), -1))).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

export function relativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function wcagContrastRatio(hex1: string, hex2: string): number {
  const c1 = hexToRgbValues(hex1), c2 = hexToRgbValues(hex2);
  const l1 = relativeLuminance(c1.r, c1.g, c1.b), l2 = relativeLuminance(c2.r, c2.g, c2.b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export const DESIGN_TOOLS: Record<string, ToolImplementation> = {
  'color-picker': {
    id: 'color-picker',
    inputs: [{ name: 'color', label: 'انتخاب رنگ', type: 'color', defaultValue: '#6D5DFC' }],
    execute(values) {
      const { r, g, b, hex } = hexToRgbValues(String(values.color || '#6D5DFC'));
      const hsl = rgbToHslValues(r, g, b);
      const shades = [20, 35, 50, 65, 80].map((l) => {
        const sh = hslToHex(hsl.h, hsl.s, l), c = hexToRgbValues(sh);
        return { hex: sh, rgb: `rgb(${c.r}, ${c.g}, ${c.b})`, label: `روشنایی ${toPersianDigits(l)}٪` };
      });
      return { kind: 'composite', stats: [{ label: 'HEX', value: hex, accent: true }, { label: 'RGB', value: `rgb(${r}, ${g}, ${b})` }, { label: 'HSL', value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` }], colors: [{ hex, rgb: `rgb(${r}, ${g}, ${b})`, label: 'رنگ اصلی' }, ...shades], copyText: hex };
    },
  },
  'hex-to-rgb': {
    id: 'hex-to-rgb',
    inputs: [{ name: 'hex', label: 'کد HEX', type: 'text', dir: 'ltr', defaultValue: '#16B8A6', required: true }],
    execute(values) {
      const { r, g, b, hex } = hexToRgbValues(String(values.hex ?? ''));
      const rgbStr = `rgb(${r}, ${g}, ${b})`;
      return { kind: 'composite', colors: [{ hex, rgb: rgbStr, label: hex }], stats: [{ label: 'RGB', value: rgbStr, accent: true }, { label: 'RGBA', value: `rgba(${r}, ${g}, ${b}, 1)` }], copyText: rgbStr };
    },
  },
  'rgb-to-hsl': {
    id: 'rgb-to-hsl',
    inputs: [
      { name: 'r', label: 'R (0-255)', type: 'number', defaultValue: 109, min: 0, max: 255, required: true },
      { name: 'g', label: 'G (0-255)', type: 'number', defaultValue: 93, min: 0, max: 255, required: true },
      { name: 'b', label: 'B (0-255)', type: 'number', defaultValue: 252, min: 0, max: 255, required: true },
    ],
    execute(values) {
      const r = Math.min(255, Math.max(0, Math.round(Number(values.r) || 0)));
      const g = Math.min(255, Math.max(0, Math.round(Number(values.g) || 0)));
      const b = Math.min(255, Math.max(0, Math.round(Number(values.b) || 0)));
      const hsl = rgbToHslValues(r, g, b);
      const hex = `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
      const hslStr = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
      return { kind: 'composite', colors: [{ hex, rgb: `rgb(${r}, ${g}, ${b})`, label: hslStr }], stats: [{ label: 'HSL', value: hslStr, accent: true }, { label: 'HEX', value: hex }], copyText: hslStr };
    },
  },
  'color-palette-gen': {
    id: 'color-palette-gen',
    inputs: [
      { name: 'base', label: 'رنگ پایه', type: 'color', defaultValue: '#6D5DFC' },
      { name: 'harmony', label: 'الگو', type: 'select', defaultValue: 'analogous', options: [{ value: 'analogous', label: 'آنالوگ' }, { value: 'complementary', label: 'مکمل' }, { value: 'triadic', label: 'سه‌گانه' }, { value: 'mono', label: 'تک‌رنگ' }] },
    ],
    execute(values) {
      const { r, g, b } = hexToRgbValues(String(values.base || '#6D5DFC'));
      const hsl = rgbToHslValues(r, g, b);
      const hexes = values.harmony === 'complementary'
        ? [hslToHex(hsl.h, hsl.s, Math.max(20, hsl.l - 15)), hslToHex(hsl.h, hsl.s, hsl.l), hslToHex(hsl.h, hsl.s, Math.min(85, hsl.l + 15)), hslToHex(hsl.h + 180, hsl.s, hsl.l), hslToHex(hsl.h + 180, hsl.s, Math.min(82, hsl.l + 14))]
        : values.harmony === 'triadic'
        ? [hslToHex(hsl.h, hsl.s, hsl.l), hslToHex(hsl.h + 120, hsl.s, hsl.l), hslToHex(hsl.h + 240, hsl.s, hsl.l), hslToHex(hsl.h, Math.max(20, hsl.s - 25), Math.min(88, hsl.l + 20)), hslToHex(hsl.h + 120, Math.max(20, hsl.s - 25), Math.max(20, hsl.l - 15))]
        : values.harmony === 'mono'
        ? [20, 35, 50, 68, 84].map((l) => hslToHex(hsl.h, hsl.s, l))
        : [-30, -15, 0, 15, 30].map((dh) => hslToHex(hsl.h + dh, hsl.s, hsl.l));
      const colors = hexes.map((hex, i) => { const c = hexToRgbValues(hex); return { hex, rgb: `rgb(${c.r}, ${c.g}, ${c.b})`, label: `رنگ ${toPersianDigits(i + 1)}` }; });
      const css = `:root {\n${colors.map((c, i) => `  --palette-${i + 1}: ${c.hex};`).join('\n')}\n}`;
      return { kind: 'composite', colors, text: css, copyText: css };
    },
  },
  'gradient-gen': {
    id: 'gradient-gen',
    mount(container) {
      const wrap = document.createElement('div'); wrap.className = 'widget-stack';
      const preview = document.createElement('div'); preview.className = 'design-preview-box';
      const controls = document.createElement('div'); controls.className = 'inline-fields';
      const c1 = document.createElement('input'); c1.type = 'color'; c1.value = '#6D5DFC'; c1.className = 'input-control color-input';
      const c2 = document.createElement('input'); c2.type = 'color'; c2.value = '#16B8A6'; c2.className = 'input-control color-input';
      const angle = document.createElement('input'); angle.type = 'range'; angle.min = '0'; angle.max = '360'; angle.value = '135'; angle.className = 'input-control';
      const typeSel = document.createElement('select'); typeSel.className = 'input-control';
      const o1 = new Option('گرادیان خطی', 'linear'), o2 = new Option('گرادیان شعاعی', 'radial');
      typeSel.append(o1, o2);
      const codeOut = document.createElement('pre'); codeOut.className = 'code-block'; codeOut.dir = 'ltr';
      const copyBtn = document.createElement('button'); copyBtn.className = 'btn btn-primary'; copyBtn.textContent = 'کپی کد CSS';
      const update = () => {
        const bg = typeSel.value === 'radial' ? `radial-gradient(circle, ${c1.value} 0%, ${c2.value} 100%)` : `linear-gradient(${angle.value}deg, ${c1.value} 0%, ${c2.value} 100%)`;
        preview.style.background = bg; codeOut.textContent = `background: ${bg};`;
      };
      [c1, c2, angle, typeSel].forEach((e) => e.addEventListener('input', update));
      copyBtn.onclick = () => navigator.clipboard?.writeText(codeOut.textContent ?? '');
      controls.append(c1, c2, typeSel, angle); wrap.append(preview, controls, codeOut, copyBtn); container.appendChild(wrap); update();
    },
  },
  'box-shadow-gen': {
    id: 'box-shadow-gen',
    mount(container) {
      const wrap = document.createElement('div'); wrap.className = 'widget-stack';
      const stage = document.createElement('div'); stage.className = 'shadow-stage';
      const box = document.createElement('div'); box.className = 'shadow-demo-box'; box.textContent = 'پیش‌نمایش سایه';
      stage.appendChild(box);
      const makeRange = (label: string, min: number, max: number, val: number) => {
        const g = document.createElement('label'); g.className = 'field-group';
        const span = document.createElement('span'); const input = document.createElement('input');
        input.type = 'range'; input.min = String(min); input.max = String(max); input.value = String(val);
        g.append(span, input); return { g, input, span, label };
      };
      const items = [makeRange('افقی X', -40, 40, 0), makeRange('عمودی Y', -40, 40, 14), makeRange('Blur', 0, 80, 32), makeRange('Spread', -20, 40, -6), makeRange('شفافیت ٪', 5, 80, 22)];
      const grid = document.createElement('div'); grid.className = 'inline-fields'; items.forEach((i) => grid.appendChild(i.g));
      const codeOut = document.createElement('pre'); codeOut.className = 'code-block'; codeOut.dir = 'ltr';
      const copyBtn = document.createElement('button'); copyBtn.className = 'btn btn-primary'; copyBtn.textContent = 'کپی کد Box Shadow';
      const update = () => {
        items.forEach((i) => { i.span.textContent = `${i.label}: ${toPersianDigits(i.input.value)}`; });
        const val = `${items[0].input.value}px ${items[1].input.value}px ${items[2].input.value}px ${items[3].input.value}px rgba(15, 23, 42, ${(Number(items[4].input.value) / 100).toFixed(2)})`;
        box.style.boxShadow = val; codeOut.textContent = `box-shadow: ${val};`;
      };
      items.forEach((i) => i.input.addEventListener('input', update));
      copyBtn.onclick = () => navigator.clipboard?.writeText(codeOut.textContent ?? '');
      wrap.append(stage, grid, codeOut, copyBtn); container.appendChild(wrap); update();
    },
  },
  'border-radius-gen': {
    id: 'border-radius-gen',
    mount(container) {
      const wrap = document.createElement('div'); wrap.className = 'widget-stack';
      const stage = document.createElement('div'); stage.className = 'shadow-stage';
      const box = document.createElement('div'); box.className = 'shadow-demo-box'; box.textContent = 'پیش‌نمایش گوشه گرد';
      stage.appendChild(box);
      const corners = ['بالا چپ', 'بالا راست', 'پایین راست', 'پایین چپ'].map((label) => {
        const g = document.createElement('label'); g.className = 'field-group';
        const span = document.createElement('span'); const input = document.createElement('input');
        input.type = 'range'; input.min = '0'; input.max = '100'; input.value = '24';
        g.append(span, input); return { label, g, span, input };
      });
      const grid = document.createElement('div'); grid.className = 'inline-fields'; corners.forEach((c) => grid.appendChild(c.g));
      const codeOut = document.createElement('pre'); codeOut.className = 'code-block'; codeOut.dir = 'ltr';
      const copyBtn = document.createElement('button'); copyBtn.className = 'btn btn-primary'; copyBtn.textContent = 'کپی کد CSS';
      const update = () => {
        corners.forEach((c) => { c.span.textContent = `${c.label}: ${toPersianDigits(c.input.value)}px`; });
        const val = corners.map((c) => `${c.input.value}px`).join(' ');
        box.style.borderRadius = val; codeOut.textContent = `border-radius: ${val};`;
      };
      corners.forEach((c) => c.input.addEventListener('input', update));
      copyBtn.onclick = () => navigator.clipboard?.writeText(codeOut.textContent ?? '');
      wrap.append(stage, grid, codeOut, copyBtn); container.appendChild(wrap); update();
    },
  },
  'css-snippet-gen': {
    id: 'css-snippet-gen',
    inputs: [
      { name: 'preset', label: 'الگوی CSS', type: 'select', defaultValue: 'glass', options: [{ value: 'glass', label: 'Glassmorphism' }, { value: 'button', label: 'دکمه گرادیان' }, { value: 'card', label: 'کارت SaaS' }] },
      { name: 'accent', label: 'رنگ اصلی', type: 'color', defaultValue: '#6D5DFC' },
    ],
    execute(values) {
      const c = String(values.accent || '#6D5DFC');
      const css = values.preset === 'glass'
        ? `.glass-card {\n  background: rgba(255,255,255,0.14);\n  backdrop-filter: blur(16px);\n  border: 1px solid rgba(255,255,255,0.22);\n  border-radius: 18px;\n}`
        : values.preset === 'button'
        ? `.primary-btn {\n  background: linear-gradient(135deg, ${c}, #16B8A6);\n  color: #fff;\n  border: none;\n  border-radius: 12px;\n  padding: 0.75rem 1.4rem;\n}`
        : `.saas-card {\n  background: #fff;\n  border: 1px solid rgba(15,23,42,0.08);\n  border-top: 3px solid ${c};\n  border-radius: 16px;\n  padding: 1.25rem;\n}`;
      return { kind: 'code', codeLanguage: 'css', text: css, copyText: css };
    },
  },
  'contrast-checker': {
    id: 'contrast-checker',
    inputs: [
      { name: 'fg', label: 'رنگ متن', type: 'color', defaultValue: '#FFFFFF' },
      { name: 'bg', label: 'رنگ پس‌زمینه', type: 'color', defaultValue: '#6D5DFC' },
    ],
    execute(values) {
      const fg = String(values.fg || '#FFFFFF'), bg = String(values.bg || '#6D5DFC');
      const ratio = wcagContrastRatio(fg, bg);
      return {
        kind: 'composite',
        stats: [
          { label: 'نسبت کنتراست', value: `${formatFaNumber(ratio, 2)} : ۱`, accent: true },
          { label: 'WCAG AA (≥ 4.5)', value: ratio >= 4.5 ? 'قبول ✓' : 'رد ✗' },
          { label: 'WCAG AAA (≥ 7.0)', value: ratio >= 7 ? 'قبول ✓' : 'رد ✗' },
          { label: 'متن درشت AA (≥ 3.0)', value: ratio >= 3 ? 'قبول ✓' : 'رد ✗' },
        ],
        colors: [{ hex: fg.toUpperCase(), rgb: 'متن', label: 'رنگ متن' }, { hex: bg.toUpperCase(), rgb: 'پس‌زمینه', label: 'پس‌زمینه' }],
        copyText: `${ratio.toFixed(2)}:1`,
      };
    },
  },
  'random-color': {
    id: 'random-color',
    inputs: [{ name: 'count', label: 'تعداد رنگ', type: 'number', defaultValue: 6, min: 1, max: 12 }],
    execute(values) {
      const count = Math.min(12, Math.max(1, Number(values.count) || 6));
      const colors = Array.from({ length: count }, (_, i) => {
        const b = new Uint8Array(3); crypto.getRandomValues(b);
        const hex = `#${Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
        return { hex, rgb: `rgb(${b[0]}, ${b[1]}, ${b[2]})`, label: `رنگ ${toPersianDigits(i + 1)}` };
      });
      return { kind: 'palette', colors, copyText: colors.map((c) => c.hex).join(', ') };
    },
  },
  'design-image-color': {
    id: 'design-image-color',
    inputs: [{ name: 'file', label: 'تصویر', type: 'file', accept: 'image/*', required: true }],
    async execute(values) {
      if (!(values.file instanceof File)) throw new AbzarakError('FILE_INVALID', 'لطفاً یک تصویر انتخاب کنید.');
      const colors = await extractDominantColors(values.file, 6);
      const css = `:root {\n${colors.map((c, i) => `  --img-color-${i + 1}: ${c.hex};`).join('\n')}\n}`;
      return { kind: 'composite', colors, text: css, copyText: css };
    },
  },
};
