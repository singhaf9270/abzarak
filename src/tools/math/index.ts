import type { ToolImplementation } from '../../types/tool';
import { AbzarakError } from '../../errors/errorHandler';
import { formatFaNumber, toEnglishDigits, toPersianDigits } from '../../i18n/fa';

function parseNum(val: unknown, label: string): number {
  const clean = toEnglishDigits(String(val ?? '')).replace(/[,،\s]/g, '');
  const n = Number(clean);
  if (!clean || !Number.isFinite(n)) throw new AbzarakError('VALIDATION_ERROR', `مقدار عددی «${label}» معتبر نیست.`);
  return n;
}

function parseNumberList(raw: unknown): number[] {
  const s = toEnglishDigits(String(raw ?? '')).trim();
  if (!s) throw new AbzarakError('VALIDATION_ERROR', 'لطفاً حداقل یک عدد وارد کنید.');
  const nums = s.split(/[\s,،;\n]+/).filter(Boolean).map(Number);
  if (!nums.length || nums.some((n) => !Number.isFinite(n))) throw new AbzarakError('VALIDATION_ERROR', 'فهرست شامل مقدار غیرعددی است.');
  return nums;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a)), y = Math.abs(Math.round(b));
  while (y !== 0) [x, y] = [y, x % y];
  return x || 1;
}

export function evaluateSafeExpression(expr: string): number {
  const clean = toEnglishDigits(expr).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'pi').trim();
  if (!clean) throw new AbzarakError('VALIDATION_ERROR', 'عبارت ریاضی خالی است.');
  if (clean.length > 300) throw new AbzarakError('VALIDATION_ERROR', 'عبارت ریاضی بیش از حد طولانی است.');

  type Token = { type: 'num' | 'op' | 'fn' | 'lparen' | 'rparen'; value: string };
  const tokens: Token[] = [];
  let i = 0;
  while (i < clean.length) {
    const ch = clean[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      while (i < clean.length && /[0-9.]/.test(clean[i])) numStr += clean[i++];
      if (Number.isNaN(Number(numStr))) throw new AbzarakError('VALIDATION_ERROR', `عدد نامعتبر: ${numStr}`);
      tokens.push({ type: 'num', value: numStr });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let id = '';
      while (i < clean.length && /[a-zA-Z]/.test(clean[i])) id += clean[i++];
      const low = id.toLowerCase();
      if (low === 'pi') tokens.push({ type: 'num', value: String(Math.PI) });
      else if (low === 'e') tokens.push({ type: 'num', value: String(Math.E) });
      else if (['sin', 'cos', 'tan', 'sqrt', 'log', 'ln', 'abs', 'floor', 'ceil', 'round'].includes(low)) tokens.push({ type: 'fn', value: low });
      else throw new AbzarakError('VALIDATION_ERROR', `تابع ناشناخته: ${id}`);
      continue;
    }
    if (ch === '(') { tokens.push({ type: 'lparen', value: '(' }); i++; continue; }
    if (ch === ')') { tokens.push({ type: 'rparen', value: ')' }); i++; continue; }
    if ('+-*/^%'.includes(ch)) {
      const prev = tokens[tokens.length - 1];
      tokens.push({ type: 'op', value: ch === '-' && (!prev || prev.type === 'op' || prev.type === 'lparen' || prev.type === 'fn') ? 'u-' : ch });
      i++;
      continue;
    }
    throw new AbzarakError('VALIDATION_ERROR', `کاراکتر غیرمجاز: ${ch}`);
  }

  const prec: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, '^': 3, 'u-': 4 };
  const rightAssoc = new Set(['^', 'u-']);
  const output: Token[] = [];
  const stack: Token[] = [];
  for (const tok of tokens) {
    if (tok.type === 'num') output.push(tok);
    else if (tok.type === 'fn') stack.push(tok);
    else if (tok.type === 'op') {
      while (stack.length) {
        const top = stack[stack.length - 1];
        if (top.type === 'op' && ((rightAssoc.has(tok.value) && prec[tok.value] < prec[top.value]) || (!rightAssoc.has(tok.value) && prec[tok.value] <= prec[top.value]))) {
          output.push(stack.pop()!);
        } else break;
      }
      stack.push(tok);
    } else if (tok.type === 'lparen') stack.push(tok);
    else if (tok.type === 'rparen') {
      while (stack.length && stack[stack.length - 1].type !== 'lparen') output.push(stack.pop()!);
      if (!stack.length) throw new AbzarakError('VALIDATION_ERROR', 'پرانتزها نامتعادل هستند.');
      stack.pop();
      if (stack.length && stack[stack.length - 1].type === 'fn') output.push(stack.pop()!);
    }
  }
  while (stack.length) {
    const top = stack.pop()!;
    if (top.type === 'lparen') throw new AbzarakError('VALIDATION_ERROR', 'پرانتز باز بسته نشده است.');
    output.push(top);
  }

  const evalStack: number[] = [];
  for (const tok of output) {
    if (tok.type === 'num') evalStack.push(Number(tok.value));
    else if (tok.type === 'op') {
      if (tok.value === 'u-') {
        const a = evalStack.pop();
        if (a === undefined) throw new AbzarakError('VALIDATION_ERROR', 'عبارت ناقص است.');
        evalStack.push(-a);
      } else {
        const b = evalStack.pop(), a = evalStack.pop();
        if (a === undefined || b === undefined) throw new AbzarakError('VALIDATION_ERROR', 'عبارت ناقص است.');
        if (tok.value === '+') evalStack.push(a + b);
        else if (tok.value === '-') evalStack.push(a - b);
        else if (tok.value === '*') evalStack.push(a * b);
        else if (tok.value === '/') { if (b === 0) throw new AbzarakError('VALIDATION_ERROR', 'تقسیم بر صفر مجاز نیست.'); evalStack.push(a / b); }
        else if (tok.value === '%') evalStack.push(a % b);
        else if (tok.value === '^') evalStack.push(Math.pow(a, b));
      }
    } else if (tok.type === 'fn') {
      const a = evalStack.pop();
      if (a === undefined) throw new AbzarakError('VALIDATION_ERROR', 'ورودی تابع ناقص است.');
      if (tok.value === 'sin') evalStack.push(Math.sin((a * Math.PI) / 180));
      else if (tok.value === 'cos') evalStack.push(Math.cos((a * Math.PI) / 180));
      else if (tok.value === 'tan') evalStack.push(Math.tan((a * Math.PI) / 180));
      else if (tok.value === 'sqrt') { if (a < 0) throw new AbzarakError('VALIDATION_ERROR', 'جذر عدد منفی تعریف نشده است.'); evalStack.push(Math.sqrt(a)); }
      else if (tok.value === 'log') evalStack.push(Math.log10(a));
      else if (tok.value === 'ln') evalStack.push(Math.log(a));
      else if (tok.value === 'abs') evalStack.push(Math.abs(a));
      else if (tok.value === 'floor') evalStack.push(Math.floor(a));
      else if (tok.value === 'ceil') evalStack.push(Math.ceil(a));
      else if (tok.value === 'round') evalStack.push(Math.round(a));
    }
  }
  if (evalStack.length !== 1 || !Number.isFinite(evalStack[0])) throw new AbzarakError('VALIDATION_ERROR', 'محاسبه عبارت ناموفق بود.');
  return evalStack[0];
}

export const MATH_TOOLS: Record<string, ToolImplementation> = {
  'percent-calc': {
    id: 'percent-calc',
    inputs: [
      { name: 'mode', label: 'نوع محاسبه', type: 'select', defaultValue: 'of', options: [{ value: 'of', label: 'X درصد از Y' }, { value: 'what', label: 'X چند درصد از Y است' }, { value: 'change', label: 'درصد تغییر از X به Y' }] },
      { name: 'x', label: 'عدد اول (X)', type: 'number', required: true, defaultValue: 25 },
      { name: 'y', label: 'عدد دوم (Y)', type: 'number', required: true, defaultValue: 200 },
    ],
    execute(values) {
      const x = parseNum(values.x, 'عدد اول'), y = parseNum(values.y, 'عدد دوم');
      let res = 0;
      if (values.mode === 'of') res = (x / 100) * y;
      else if (values.mode === 'what') { if (y === 0) throw new AbzarakError('VALIDATION_ERROR', 'عدد دوم نباید صفر باشد.'); res = (x / y) * 100; }
      else { if (x === 0) throw new AbzarakError('VALIDATION_ERROR', 'عدد مبنا نباید صفر باشد.'); res = ((y - x) / x) * 100; }
      return { kind: 'stats', stats: [{ label: 'نتیجه', value: `${formatFaNumber(res, 4)}${values.mode === 'of' ? '' : '٪'}`, accent: true }], copyText: String(Number(res.toFixed(4))) };
    },
  },
  'discount-calc': {
    id: 'discount-calc',
    inputs: [
      { name: 'price', label: 'قیمت اولیه', type: 'number', required: true, defaultValue: 1500000 },
      { name: 'percent', label: 'درصد تخفیف', type: 'number', required: true, defaultValue: 20, min: 0, max: 100 },
    ],
    execute(values) {
      const p = parseNum(values.price, 'قیمت'), pct = parseNum(values.percent, 'تخفیف');
      if (pct < 0 || pct > 100) throw new AbzarakError('VALIDATION_ERROR', 'درصد تخفیف باید بین ۰ تا ۱۰۰ باشد.');
      const saved = (p * pct) / 100;
      return { kind: 'stats', stats: [{ label: 'قیمت نهایی', value: formatFaNumber(p - saved, 2), accent: true }, { label: 'مبلغ تخفیف', value: formatFaNumber(saved, 2) }], copyText: String(p - saved) };
    },
  },
  'price-increase-calc': {
    id: 'price-increase-calc',
    inputs: [
      { name: 'price', label: 'قیمت اولیه', type: 'number', required: true, defaultValue: 1000000 },
      { name: 'percent', label: 'درصد افزایش', type: 'number', required: true, defaultValue: 15 },
    ],
    execute(values) {
      const p = parseNum(values.price, 'قیمت'), pct = parseNum(values.percent, 'درصد');
      const diff = (p * pct) / 100;
      return { kind: 'stats', stats: [{ label: 'قیمت جدید', value: formatFaNumber(p + diff, 2), accent: true }, { label: 'میزان افزایش', value: formatFaNumber(diff, 2) }], copyText: String(p + diff) };
    },
  },
  'mean-calc': {
    id: 'mean-calc',
    inputs: [{ name: 'numbers', label: 'فهرست اعداد', type: 'textarea', rows: 4, dir: 'ltr', required: true }],
    execute(values) {
      const nums = parseNumberList(values.numbers);
      const sum = nums.reduce((a, b) => a + b, 0);
      const mean = sum / nums.length;
      return {
        kind: 'stats',
        stats: [
          { label: 'میانگین', value: formatFaNumber(mean, 4), accent: true },
          { label: 'تعداد', value: toPersianDigits(nums.length) },
          { label: 'مجموع', value: formatFaNumber(sum, 4) },
          { label: 'کمینه / بیشینه', value: `${formatFaNumber(Math.min(...nums))} / ${formatFaNumber(Math.max(...nums))}` },
        ],
        copyText: String(Number(mean.toFixed(6))),
      };
    },
  },
  'median-calc': {
    id: 'median-calc',
    inputs: [{ name: 'numbers', label: 'فهرست اعداد', type: 'textarea', rows: 4, dir: 'ltr', required: true }],
    execute(values) {
      const nums = parseNumberList(values.numbers).sort((a, b) => a - b);
      const mid = Math.floor(nums.length / 2);
      const median = nums.length % 2 === 0 ? (nums[mid - 1] + nums[mid]) / 2 : nums[mid];
      return { kind: 'stats', stats: [{ label: 'میانه (Median)', value: formatFaNumber(median, 4), accent: true }, { label: 'دامنه تغییرات', value: formatFaNumber(nums[nums.length - 1] - nums[0], 4) }], copyText: String(median) };
    },
  },
  'stddev-calc': {
    id: 'stddev-calc',
    inputs: [{ name: 'numbers', label: 'فهرست اعداد (حداقل ۲ عدد)', type: 'textarea', rows: 4, dir: 'ltr', required: true }],
    execute(values) {
      const nums = parseNumberList(values.numbers);
      if (nums.length < 2) throw new AbzarakError('VALIDATION_ERROR', 'حداقل ۲ عدد وارد کنید.');
      const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
      const sumSq = nums.reduce((acc, x) => acc + (x - mean) ** 2, 0);
      const sVar = sumSq / (nums.length - 1), pVar = sumSq / nums.length;
      return {
        kind: 'stats',
        stats: [
          { label: 'انحراف معیار نمونه (s)', value: formatFaNumber(Math.sqrt(sVar), 5), accent: true },
          { label: 'انحراف معیار جامعه (σ)', value: formatFaNumber(Math.sqrt(pVar), 5), accent: true },
          { label: 'واریانس نمونه', value: formatFaNumber(sVar, 5) },
          { label: 'میانگین', value: formatFaNumber(mean, 4) },
        ],
        copyText: String(Number(Math.sqrt(sVar).toFixed(5))),
      };
    },
  },
  'profit-calc': {
    id: 'profit-calc',
    inputs: [
      { name: 'cost', label: 'قیمت تمام‌شده', type: 'number', required: true, defaultValue: 800000 },
      { name: 'revenue', label: 'قیمت فروش', type: 'number', required: true, defaultValue: 1100000 },
    ],
    execute(values) {
      const c = parseNum(values.cost, 'خرید'), r = parseNum(values.revenue, 'فروش');
      const profit = r - c;
      return {
        kind: 'stats',
        stats: [
          { label: profit >= 0 ? 'سود خالص' : 'زیان خالص', value: formatFaNumber(profit, 2), accent: true },
          { label: 'حاشیه سود (Margin)', value: `${formatFaNumber(r ? (profit / r) * 100 : 0, 2)}٪` },
          { label: 'نرخ افزایش (Markup)', value: `${formatFaNumber(c ? (profit / c) * 100 : 0, 2)}٪` },
        ],
        copyText: String(profit),
      };
    },
  },
  'tax-calc': {
    id: 'tax-calc',
    inputs: [
      { name: 'amount', label: 'مبلغ', type: 'number', required: true, defaultValue: 1000000 },
      { name: 'rate', label: 'نرخ مالیات (٪)', type: 'number', required: true, defaultValue: 10 },
      { name: 'mode', label: 'حالت', type: 'select', defaultValue: 'add', options: [{ value: 'add', label: 'افزودن مالیات' }, { value: 'extract', label: 'استخراج از کل' }] },
    ],
    execute(values) {
      const a = parseNum(values.amount, 'مبلغ'), r = parseNum(values.rate, 'نرخ');
      const net = values.mode === 'extract' ? a / (1 + r / 100) : a;
      const gross = values.mode === 'extract' ? a : a * (1 + r / 100);
      return {
        kind: 'stats',
        stats: [
          { label: 'مبلغ نهایی با مالیات', value: formatFaNumber(gross, 2), accent: true },
          { label: 'مبلغ مالیات', value: formatFaNumber(gross - net, 2) },
          { label: 'مبلغ خالص', value: formatFaNumber(net, 2) },
        ],
        copyText: String(Math.round(gross)),
      };
    },
  },
  'split-bill-calc': {
    id: 'split-bill-calc',
    inputs: [
      { name: 'total', label: 'مبلغ کل', type: 'number', required: true, defaultValue: 1200000 },
      { name: 'people', label: 'تعداد نفرات', type: 'number', required: true, defaultValue: 4, min: 1 },
      { name: 'tip', label: 'درصد سرویس/انعام', type: 'number', defaultValue: 0, min: 0 },
    ],
    execute(values) {
      const t = parseNum(values.total, 'مبلغ'), p = Math.max(1, Math.round(parseNum(values.people, 'نفرات')));
      const grand = t * (1 + Math.max(0, Number(values.tip) || 0) / 100);
      return { kind: 'stats', stats: [{ label: 'سهم هر نفر', value: formatFaNumber(grand / p, 2), accent: true }, { label: 'مبلغ کل', value: formatFaNumber(grand, 2) }], copyText: String(Math.round(grand / p)) };
    },
  },
  'ratio-calc': {
    id: 'ratio-calc',
    inputs: [
      { name: 'a', label: 'عدد اول (A)', type: 'number', required: true, defaultValue: 1920 },
      { name: 'b', label: 'عدد دوم (B)', type: 'number', required: true, defaultValue: 1080 },
      { name: 'c', label: 'مقدار جدید A (اختیاری)', type: 'number' },
    ],
    execute(values) {
      const a = parseNum(values.a, 'A'), b = parseNum(values.b, 'B');
      if (a === 0 || b === 0) throw new AbzarakError('VALIDATION_ERROR', 'مقادیر نباید صفر باشند.');
      const g = gcd(a, b);
      const stats = [{ label: 'نسبت ساده‌شده', value: `${toPersianDigits(a / g)} : ${toPersianDigits(b / g)}`, accent: true }];
      if (String(values.c ?? '').trim()) {
        const c = parseNum(values.c, 'C');
        stats.push({ label: `مقدار متناسب`, value: formatFaNumber((c * b) / a, 2), accent: true });
      }
      return { kind: 'stats', stats, copyText: `${a / g}:${b / g}` };
    },
  },
  'loan-installment-calc': {
    id: 'loan-installment-calc',
    inputs: [
      { name: 'principal', label: 'مبلغ وام (تومان)', type: 'number', required: true, defaultValue: 100000000 },
      { name: 'annualRate', label: 'نرخ سود سالانه (٪)', type: 'number', required: true, defaultValue: 23 },
      { name: 'months', label: 'مدت (ماه)', type: 'number', required: true, defaultValue: 36, min: 1, max: 360 },
    ],
    execute(values) {
      const P = parseNum(values.principal, 'وام'), r = parseNum(values.annualRate, 'نرخ') / 100 / 12, n = Math.max(1, Math.round(parseNum(values.months, 'ماه')));
      const monthly = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const total = monthly * n;
      return {
        kind: 'stats',
        stats: [
          { label: 'قسط ماهانه', value: `${formatFaNumber(Math.round(monthly))} تومان`, accent: true },
          { label: 'کل سود وام', value: `${formatFaNumber(Math.round(total - P))} تومان` },
          { label: 'مجموع بازپرداخت', value: `${formatFaNumber(Math.round(total))} تومان` },
        ],
        copyText: String(Math.round(monthly)),
      };
    },
  },
  'interest-calc': {
    id: 'interest-calc',
    inputs: [
      { name: 'principal', label: 'سرمایه اولیه', type: 'number', required: true, defaultValue: 50000000 },
      { name: 'rate', label: 'نرخ سالانه (٪)', type: 'number', required: true, defaultValue: 20 },
      { name: 'years', label: 'مدت (سال)', type: 'number', required: true, defaultValue: 3 },
      { name: 'type', label: 'نوع سود', type: 'select', defaultValue: 'compound', options: [{ value: 'simple', label: 'ساده' }, { value: 'compound', label: 'مرکب (ماهانه)' }] },
    ],
    execute(values) {
      const P = parseNum(values.principal, 'سرمایه'), r = parseNum(values.rate, 'نرخ') / 100, t = parseNum(values.years, 'مدت');
      const total = values.type === 'simple' ? P * (1 + r * t) : P * Math.pow(1 + r / 12, 12 * t);
      return { kind: 'stats', stats: [{ label: 'مبلغ نهایی', value: formatFaNumber(Math.round(total)), accent: true }, { label: 'سود کسب‌شده', value: formatFaNumber(Math.round(total - P)) }], copyText: String(Math.round(total)) };
    },
  },
  'area-calc': {
    id: 'area-calc',
    inputs: [
      { name: 'shape', label: 'شکل', type: 'select', defaultValue: 'rectangle', options: [{ value: 'rectangle', label: 'مستطیل' }, { value: 'square', label: 'مربع' }, { value: 'circle', label: 'دایره' }, { value: 'triangle', label: 'مثلث' }] },
      { name: 'a', label: 'بُعد اول', type: 'number', required: true, defaultValue: 10 },
      { name: 'b', label: 'بُعد دوم', type: 'number', defaultValue: 5 },
    ],
    execute(values) {
      const a = parseNum(values.a, 'بُعد اول'), b = Number(values.b) || 0;
      const area = values.shape === 'square' ? a * a : values.shape === 'circle' ? Math.PI * a * a : values.shape === 'triangle' ? 0.5 * a * b : a * b;
      return { kind: 'stats', stats: [{ label: 'مساحت', value: formatFaNumber(area, 4), accent: true }], copyText: String(Number(area.toFixed(4))) };
    },
  },
  'volume-calc': {
    id: 'volume-calc',
    inputs: [
      { name: 'shape', label: 'جسم', type: 'select', defaultValue: 'box', options: [{ value: 'cube', label: 'مکعب' }, { value: 'box', label: 'مکعب‌مستطیل' }, { value: 'sphere', label: 'کره' }, { value: 'cylinder', label: 'استوانه' }, { value: 'cone', label: 'مخروط' }] },
      { name: 'a', label: 'بُعد اول', type: 'number', required: true, defaultValue: 5 },
      { name: 'b', label: 'بُعد دوم', type: 'number', defaultValue: 4 },
      { name: 'c', label: 'بُعد سوم', type: 'number', defaultValue: 3 },
    ],
    execute(values) {
      const a = parseNum(values.a, 'بُعد اول'), b = Number(values.b) || 0, c = Number(values.c) || 0;
      const v = values.shape === 'cube' ? a ** 3 : values.shape === 'sphere' ? (4 / 3) * Math.PI * a ** 3 : values.shape === 'cylinder' ? Math.PI * a * a * b : values.shape === 'cone' ? (1 / 3) * Math.PI * a * a * b : a * b * c;
      return { kind: 'stats', stats: [{ label: 'حجم', value: formatFaNumber(v, 4), accent: true }], copyText: String(Number(v.toFixed(4))) };
    },
  },
  'scientific-calc': {
    id: 'scientific-calc',
    mount(container) {
      const wrap = document.createElement('div');
      wrap.className = 'widget-stack';
      const display = document.createElement('input');
      display.type = 'text';
      display.className = 'input-control calc-display';
      display.dir = 'ltr';
      display.placeholder = 'sin(30) + sqrt(144) * 2';
      const resBox = document.createElement('div');
      resBox.className = 'calc-result-line';
      resBox.textContent = 'عبارت ریاضی را وارد کرده و کلید = یا Enter را بزنید';
      const keys = ['sin(', 'cos(', 'tan(', 'sqrt(', '(', ')', 'log(', 'ln(', 'abs(', 'pi', '^', 'C', '7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '%', '+', '⌫', '='];
      const grid = document.createElement('div');
      grid.className = 'calc-keypad';
      const runCalc = () => {
        try {
          const val = evaluateSafeExpression(display.value);
          resBox.textContent = `= ${formatFaNumber(val, 8)}`;
          resBox.classList.remove('is-error');
        } catch (err) {
          resBox.textContent = err instanceof AbzarakError ? err.userMessage : 'عبارت نامعتبر';
          resBox.classList.add('is-error');
        }
      };
      for (const k of keys) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = k === '=' ? 'btn btn-primary' : k === 'C' ? 'btn btn-danger-soft' : 'btn btn-secondary';
        btn.textContent = k;
        btn.onclick = () => {
          if (k === 'C') { display.value = ''; resBox.textContent = 'پاک شد'; resBox.classList.remove('is-error'); }
          else if (k === '⌫') display.value = display.value.slice(0, -1);
          else if (k === '=') runCalc();
          else { display.value += k; display.focus(); }
        };
        grid.appendChild(btn);
      }
      display.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runCalc(); } });
      wrap.append(display, resBox, grid);
      container.appendChild(wrap);
    },
  },
  'random-number': {
    id: 'random-number',
    inputs: [
      { name: 'min', label: 'حداقل', type: 'number', required: true, defaultValue: 1 },
      { name: 'max', label: 'حداکثر', type: 'number', required: true, defaultValue: 100 },
      { name: 'count', label: 'تعداد', type: 'number', required: true, defaultValue: 5, min: 1, max: 500 },
      { name: 'unique', label: 'بدون تکرار', type: 'checkbox', defaultValue: true },
    ],
    execute(values) {
      const min = Math.ceil(parseNum(values.min, 'حداقل')), max = Math.floor(parseNum(values.max, 'حداکثر'));
      const count = Math.min(500, Math.max(1, Math.round(parseNum(values.count, 'تعداد'))));
      if (max < min) throw new AbzarakError('VALIDATION_ERROR', 'حداکثر باید بزرگ‌تر یا مساوی حداقل باشد.');
      const range = max - min + 1;
      if (values.unique && count > range) throw new AbzarakError('VALIDATION_ERROR', 'تعداد از گستره اعداد بدون تکرار بیشتر است.');
      const nums: number[] = [], used = new Set<number>(), buf = new Uint32Array(1);
      while (nums.length < count) {
        crypto.getRandomValues(buf);
        const n = min + (buf[0] % range);
        if (values.unique) { if (used.has(n)) continue; used.add(n); }
        nums.push(n);
      }
      return { kind: 'text', text: toPersianDigits(nums.join('، ')), copyText: nums.join(', ') };
    },
  },
};
