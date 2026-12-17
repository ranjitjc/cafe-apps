import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// `pnpm dev` serves on localhost; `pnpm dev:lan` (vite --host) serves on the local network.
export default defineConfig({
  // '/' locally. The GitHub Pages workflow sets APP_BASE to the app's folder, such as
  // '/cafe-apps/phone/' (ADR 0006).
  base: process.env.APP_BASE || '/',
  plugins: [react(), tailwindcss()],
  // One .env at the repo root for the server and both apps (see .env.example).
  envDir: '../..',
  // VITE_* plus the one server variable the phone needs: the cafe time zone (times shown in A8).
  envPrefix: ['VITE_', 'CAFE_TIME_ZONE'],
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    css: false,
  },
});
