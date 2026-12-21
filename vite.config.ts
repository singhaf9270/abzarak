import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/pdf-lib')) return 'vendor-pdf';
          if (id.includes('node_modules/qrcode') || id.includes('node_modules/jsbarcode')) return 'vendor-codes';
          if (id.includes('node_modules/jalaali-js')) return 'vendor-jalali';
          if (id.includes('/src/tools/pdf/')) return 'chunk-tools-pdf';
          if (id.includes('/src/tools/image/')) return 'chunk-tools-image';
          if (id.includes('/src/tools/dev/')) return 'chunk-tools-dev';
          if (id.includes('/src/tools/text/')) return 'chunk-tools-text';
          if (id.includes('/src/tools/math/')) return 'chunk-tools-math';
          if (id.includes('/src/tools/datetime/')) return 'chunk-tools-datetime';
          if (id.includes('/src/tools/design/')) return 'chunk-tools-design';
          if (id.includes('/src/tools/convert/')) return 'chunk-tools-convert';
          if (id.includes('/src/tools/study/')) return 'chunk-tools-study';
          if (id.includes('/src/tools/security/')) return 'chunk-tools-security';
        },
      },
    },
  },
  worker: {
    format: 'es',
  },
});
