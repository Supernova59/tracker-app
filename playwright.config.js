import { defineConfig, devices } from '@playwright/test'

// Les dates calculées par les tests suivent le même fuseau que le navigateur.
process.env.TZ = 'Europe/Paris'

export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.spec.js',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['line']] : 'list',
  use: {
    ...devices['Pixel 7'],
    baseURL: 'http://localhost:4173',
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    // CHROME_PATH : utiliser un Chrome déjà installé.
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  webServer: { command: 'npm run build && npm run preview -- --port 4173 --strictPort', port: 4173, reuseExistingServer: !process.env.CI },
})
