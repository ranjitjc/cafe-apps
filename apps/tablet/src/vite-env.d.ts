/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** WebSocket URL of the order server, e.g. ws://localhost:8787/ws (see .env.example). */
  readonly VITE_SYNC_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
