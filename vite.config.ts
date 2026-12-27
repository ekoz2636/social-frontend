import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// the certificate of the local backend is self-signed and expires in a day
const backend = { target: 'https://social.local', changeOrigin: true, secure: false };

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': `${import.meta.dirname}/src` } },
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    allowedHosts: ['social.local'],
    proxy: {
      '/api': backend,
      '/broadcasting': backend,
      '/storage': backend,
      '/images': backend,
      '^/app/': { ...backend, ws: true },
    },
  },
  build: { outDir: 'dist', sourcemap: true },
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
