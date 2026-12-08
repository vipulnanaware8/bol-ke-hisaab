// Entry point: picks the landing page (/) or the app (/app), loads only that route's fonts,
// applies the saved theme before first paint and registers the offline service worker.
import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import { applyTheme, resolveTheme } from './lib/theme.js';
import { STORAGE_KEY } from './store/storageKey.js';
import { PageLoader } from './components/ui/PageLoader.jsx';

// Each route loads only its own code: landing visitors never download the app, and back.
const AppRoot = lazy(() => import('./app/AppRoot.jsx'));
const LandingPage = lazy(() =>
  import('./pages/LandingPage.jsx').then((m) => ({ default: m.LandingPage })),
);

// "/" is the landing page; the app lives at "/app" (Firebase rewrites every path to index.html).
const isApp = window.location.pathname.startsWith('/app');

// Only the weights each route uses. Both routes share the Devanagari faces.
const FONTS = {
  app: 'family=Inter:wght@400;500;600;700&family=Noto+Serif:wght@600;700',
  landing: 'family=Eczar:wght@700;800&family=Manrope:wght@400;600;700',
};
// The app uses display=optional: a font that arrives late never repaints the screen (faster
// largest paint on slow phones); it is cached for the next visit. The landing keeps its brand fonts.
const fonts = document.createElement('link');
fonts.rel = 'stylesheet';
fonts.href = `https://fonts.googleapis.com/css2?${FONTS[isApp ? 'app' : 'landing']}&family=Noto+Sans+Devanagari:wght@400;600&family=Noto+Serif+Devanagari:wght@600;700&display=${isApp ? 'optional' : 'swap'}`;
document.head.append(fonts);

// The saved theme is applied before the first paint, so dark mode never flashes light.
if (isApp) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')?.settings?.theme;
    applyTheme(document, resolveTheme(saved, matchMedia('(prefers-color-scheme: dark)').matches));
  } catch {
    // Storage blocked or unreadable: useTheme() applies the theme once the app loads.
  }
}

// Installable + offline (PWA). Only in production builds, so dev reloads stay fresh.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Suspense fallback={<PageLoader />}>{isApp ? <AppRoot /> : <LandingPage />}</Suspense>
  </StrictMode>,
);
