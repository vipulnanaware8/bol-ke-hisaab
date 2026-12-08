import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Tailwind v4 runs as a Vite plugin; design tokens live in src/styles/tokens.css (@theme).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // The Firestore SDK (~580 kB) is one chunk that cannot be split further. It is loaded
    // on demand (src/lib/cloud.js), only when cloud alerts are on, so it never slows first load.
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        // Big libraries get their own cached chunks, keeping each under the 500 kB warning.
        codeSplitting: {
          // React first and highest priority: groups also pull in their dependencies, so without
          // this React would land in 'charts' and every page would preload the chart library.
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 3,
            },
            {
              name: 'motion',
              test: /node_modules[\\/](framer-motion|motion-)/,
              priority: 2,
            },
            {
              name: 'charts',
              test: /node_modules[\\/](recharts|d3-|victory|es-toolkit|immer|@reduxjs|redux|reselect)/,
              priority: 1,
            },
          ],
        },
      },
    },
  },
  test: {
    // Two projects: pure logic runs in Node (fast); screens and workflows run in jsdom with
    // React Testing Library. End-to-end browser tests live in e2e/ (Playwright).
    projects: [
      {
        extends: true,
        test: { name: 'unit', include: ['tests/**/*.test.js'], environment: 'node' },
      },
      {
        extends: true,
        test: {
          name: 'ui',
          include: ['tests/ui/**/*.test.jsx'],
          environment: 'jsdom',
          // Whole-app renders in jsdom are slow on busy CI machines; 5 s caused flaky timeouts.
          testTimeout: 30000,
          setupFiles: ['tests/ui/setup.js'],
        },
      },
    ],
    coverage: {
      provider: 'v8',
      // Thresholds apply to the logic layer. React views are exercised by tests/ui (jsdom) and
      // e2e/ (Playwright), and checked by lint (jsx-a11y).
      include: [
        'src/lib/**',
        'src/store/storageKey.js',
        'src/store/{reducer,selectors,persistence}.js',
        'src/data/**',
        'src/features/commands/{sentences,draftReview}.js',
        'functions/aiAssist.js',
        'functions/alerts.js',
        'functions/telegram.js',
        'functions/codeClaims.js',
      ],
      exclude: ['src/lib/cloud.js'], // thin Firebase wrapper, needs a live project
      thresholds: { statements: 90, branches: 85, functions: 90, lines: 90 },
    },
  },
});
