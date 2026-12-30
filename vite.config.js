import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    host: true,
    port: 5173,
  },
  build: {
    target: 'es2020',
    cssMinify: true,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          i18n: ['./src/i18n/index.js', './src/i18n/translations.js']
        }
      }
    },
    assetsInlineLimit: 4096, // 4kb
  }
});
