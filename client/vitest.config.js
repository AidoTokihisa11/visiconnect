import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    css: false,
    include: ['tests/**/*.{test,spec}.{js,jsx}', 'src/**/*.{test,spec}.{js,jsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      reportsDirectory: './coverage',
      // Périmètre mesuré : logique métier et composants testables en jsdom.
      // Les modules temps réel (WebRTC/LiveKit/tldraw) sont couverts par les
      // tests E2E Playwright, pas par les tests unitaires.
      include: [
        'src/lib/utils.js',
        'src/lib/apiClient.js',
        'src/lib/stripeErrors.js',
        'src/config/**/*.js',
        'src/i18n/translationService.js',
        'src/contexts/LanguageContext.jsx',
        'src/hooks/useFormPersistence.js',
        'src/hooks/useTranslation.js',
        'src/components/SEO.jsx',
        'src/components/ScrollToTop.jsx',
        'src/components/Notification.jsx',
        'src/components/ui/button.jsx',
        'src/components/ui/HelpPopover.jsx',
      ],
      exclude: [
        'src/**/*.styles.js',
        'src/**/*.test.{js,jsx}',
        'src/**/*.spec.{js,jsx}',
        'src/**/index.{js,jsx}',
      ],
      thresholds: {
        statements: 70,
        branches: 70,
        functions: 60,
        lines: 70,
      },
    },
  },
});
