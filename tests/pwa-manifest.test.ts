import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('PWA Manifest & Service Worker Assets', () => {
  it('has a valid Persian RTL webmanifest with relative GitHub Pages paths and 192/512 icons', () => {
    const raw = fs.readFileSync(path.resolve('public/manifest.webmanifest'), 'utf-8');
    const manifest = JSON.parse(raw);
    expect(manifest.lang).toBe('fa-IR');
    expect(manifest.dir).toBe('rtl');
    expect(manifest.start_url).toBe('./');
    expect(manifest.scope).toBe('./');
    expect(manifest.display).toBe('standalone');
    const sizes = manifest.icons.map((i: { sizes: string }) => i.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    expect(fs.existsSync(path.resolve('public/icons/icon-192.png'))).toBe(true);
    expect(fs.existsSync(path.resolve('public/icons/icon-512.png'))).toBe(true);
    expect(fs.existsSync(path.resolve('public/offline.html'))).toBe(true);
    expect(fs.existsSync(path.resolve('public/sw.js'))).toBe(true);
  });
});
