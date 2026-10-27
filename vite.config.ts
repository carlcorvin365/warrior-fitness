/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: 'dist', target: 'es2020' },
  server: { host: '0.0.0.0' },
  preview: { host: '0.0.0.0', port: 8790 },
  test: { environment: 'jsdom', include: ['src/**/*.test.ts'] },
});
