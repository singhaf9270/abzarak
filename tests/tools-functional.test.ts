import { describe, expect, it } from 'vitest';
import { TEXT_TOOLS, fixPersianZwnj, computeLineDiff } from '../src/tools/text/index';
import { DEV_TOOLS } from '../src/tools/dev/index';
import { MATH_TOOLS, evaluateSafeExpression } from '../src/tools/math/index';
import { DATETIME_TOOLS } from '../src/tools/datetime/index';
import { DESIGN_TOOLS, wcagContrastRatio } from '../src/tools/design/index';
import { CONVERT_TOOLS, parseCsvRfc4180 } from '../src/tools/convert/index';
import { SECURITY_TOOLS, numberToPersianWords, settleGroupExpenses } from '../src/tools/security/index';
import { sm2Review } from '../src/tools/study/index';
import { StorageEngine } from '../src/storage/storageEngine';
import type { ToolExecutionContext } from '../src/types/tool';

function mockCtx(): ToolExecutionContext {
  return {
    signal: new AbortController().signal,
    onProgress: () => {},
    registerObjectUrl: (u) => u,
    storage: new StorageEngine(),
  };
}

describe('Text Tools', () => {
  it('counts words accurately and rejects empty input', async () => {
    const res = await TEXT_TOOLS['word-counter'].execute!({ text: 'سلام ابزارک فارسی تست' }, mockCtx());
    expect(res.stats?.[0].value).toBe('۴');
    expect(() => TEXT_TOOLS['word-counter'].execute!({ text: '   ' }, mockCtx())).toThrow();
  });

  it('fixes Persian ZWNJ properly', () => {
    expect(fixPersianZwnj('من می خواهم کتاب ها را بخوانم')).toBe('من می‌خواهم کتاب‌ها را بخوانم');
  });

  it('computes accurate line diff', () => {
    const diff = computeLineDiff('a\nb\nc', 'a\nx\nc');
    expect(diff.some((d) => d.type === 'removed' && d.text === 'b')).toBe(true);
    expect(diff.some((d) => d.type === 'added' && d.text === 'x')).toBe(true);
  });
});

describe('Developer Tools', () => {
  it('formats valid JSON and throws cleanly on invalid JSON', async () => {
    const res = await DEV_TOOLS['json-formatter'].execute!({ json: '{"b":1,"a":2}', indent: '2', sortKeys: true }, mockCtx());
    expect(res.text).toContain('"a": 2');
    expect(() => DEV_TOOLS['json-validator'].execute!({ json: '{bad json' }, mockCtx())).toThrow();
  });

  it('round-trips Persian UTF-8 strings through Base64', async () => {
    const enc = await DEV_TOOLS['base64-encoder'].execute!({ text: 'سلام ابزارک ۱۴۰۵', urlSafe: false }, mockCtx());
    const dec = await DEV_TOOLS['base64-decoder'].execute!({ encoded: enc.text }, mockCtx());
    expect(dec.text).toBe('سلام ابزارک ۱۴۰۵');
  });
});

describe('Math & Safe Evaluator', () => {
  it('evaluates scientific expressions without eval()', () => {
    expect(evaluateSafeExpression('2 + 3 * 4')).toBe(14);
    expect(evaluateSafeExpression('sqrt(144) + sin(30) * 2')).toBeCloseTo(13, 6);
    expect(() => evaluateSafeExpression('10 / 0')).toThrow();
  });

  it('calculates loan installments accurately', async () => {
    const res = await MATH_TOOLS['loan-installment-calc'].execute!({ principal: 12000000, annualRate: 0, months: 12 }, mockCtx());
    expect(res.copyText).toBe('1000000');
  });
});

describe('Jalali Calendar Accuracy (jalaali-js)', () => {
  it('converts Nowruz 2026-03-21 accurately to 1405/01/01', async () => {
    const res = await DATETIME_TOOLS['gregorian-to-jalali'].execute!({ date: '2026-03-21' }, mockCtx());
    expect(res.stats?.[0].value).toBe('۱۴۰۵/۰۱/۰۱');
  });

  it('rejects invalid Jalali leap day (1404/12/30 is non-leap)', () => {
    expect(() => DATETIME_TOOLS['jalali-to-gregorian'].execute!({ jy: 1404, jm: 12, jd: 30 }, mockCtx())).toThrow();
  });
});

describe('Design, Converters, Study & Security Tools', () => {
  it('calculates WCAG 2.1 contrast ratio accurately (black on white = 21:1)', () => {
    expect(wcagContrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
  });

  it('parses RFC 4180 CSV with quoted commas', () => {
    const rows = parseCsvRfc4180('name,note\n"Ali","Tehran, Iran"');
    expect(rows[1][1]).toBe('Tehran, Iran');
  });

  it('converts numbers to standard Persian words', () => {
    expect(numberToPersianWords(1250000)).toBe('یک میلیون و دویست و پنجاه هزار');
    expect(numberToPersianWords(0)).toBe('صفر');
  });

  it('settles group expenses with minimal transfers', () => {
    const s = settleGroupExpenses([{ name: 'علی', paid: 600 }, { name: 'سارا', paid: 0 }, { name: 'رضا', paid: 0 }]);
    expect(s.perPerson).toBe(200);
    expect(s.transfers.length).toBe(2);
  });

  it('updates SM-2 spaced repetition intervals properly', () => {
    const next = sm2Review({ id: '1', front: 'Q', back: 'A', reps: 0, interval: 0, ease: 2.5, nextDue: 0 }, 4);
    expect(next.reps).toBe(1);
    expect(next.interval).toBe(1);
  });
});
