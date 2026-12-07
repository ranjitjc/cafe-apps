/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** WebSocket URL of the order server, e.g. ws://localhost:8787/ws (see .env.example). */
  readonly VITE_SYNC_URL?: string;
  /** Cafe time zone, the same variable the server reads (exposed by vite.config.ts envPrefix). */
  readonly CAFE_TIME_ZONE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
