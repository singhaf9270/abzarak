import { describe, expect, it } from 'vitest';
import { validateFile, detectMagicSignature } from '../src/files/fileEngine';
import { evaluateSafeExpression } from '../src/tools/math/index';
import { CONVERT_TOOLS } from '../src/tools/convert/index';
import { DEV_TOOLS } from '../src/tools/dev/index';
import { StorageEngine } from '../src/storage/storageEngine';
import type { ToolExecutionContext } from '../src/types/tool';

const ctx: ToolExecutionContext = {
  signal: new AbortController().signal,
  onProgress: () => {},
  registerObjectUrl: (u) => u,
  storage: new StorageEngine(),
};

describe('Security & File Validation Suite', () => {
  it('blocks spoofed image file (text masquerading as .png)', async () => {
    const fakePng = new File(['<script>alert(1)</script>'], 'evil.png', { type: 'image/png' });
    await expect(validateFile(fakePng, { kind: 'image' })).rejects.toThrow();
  });

  it('blocks spoofed PDF file lacking %PDF- magic header', async () => {
    const fakePdf = new File(['NOT A PDF'], 'fake.pdf', { type: 'application/pdf' });
    await expect(validateFile(fakePdf, { kind: 'pdf' })).rejects.toThrow();
  });

  it('accepts valid PNG magic signature and rejects oversized files', async () => {
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    expect(detectMagicSignature(pngBytes)?.mime).toBe('image/png');
    const validPng = new File([pngBytes], 'ok.png', { type: 'image/png' });
    await expect(validateFile(validPng, { kind: 'image', maxBytes: 4 })).rejects.toThrow();
    const res = await validateFile(validPng, { kind: 'image', maxBytes: 1024 });
    expect(res.verifiedByMagicBytes).toBe(true);
  });

  it('blocks JavaScript code injection attempts in scientific calculator', () => {
    expect(() => evaluateSafeExpression('alert(1)')).toThrow();
    expect(() => evaluateSafeExpression('window.location')).toThrow();
    expect(() => evaluateSafeExpression('constructor.constructor("return 1")()')).toThrow();
  });

  it('strips untrusted <script> tags safely in HTML-to-Text and escapes HTML entities', async () => {
    const plain = await CONVERT_TOOLS['html-to-text'].execute!({ html: '<p>سلام</p><script>alert("xss")</script>' }, ctx);
    expect(plain.text).toBe('سلام');
    expect(plain.text).not.toContain('alert');

    const escaped = await DEV_TOOLS['html-entity-encoder'].execute!({ text: '<img src=x onerror=alert(1)>' }, ctx);
    expect(escaped.text).toBe('&lt;img src=x onerror=alert(1)&gt;');
  });
});
