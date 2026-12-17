import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { restoreDeepLink } from './app/basePath.ts';
import './index.css';

// A deep link that came through GitHub Pages' 404 page (ADR 0006); does nothing locally.
restoreDeepLink(import.meta.env.BASE_URL, window.location, window.history);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
