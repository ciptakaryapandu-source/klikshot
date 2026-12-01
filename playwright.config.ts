import { defineConfig, devices } from '@playwright/test'

// Tes end-to-end memakai Firebase Emulator (npm run emulators) + build mode emulator.
export default defineConfig({
  testDir: 'e2e',
  timeout: 240_000,
  expect: { timeout: 15_000 },
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    ...devices['Pixel 7'],
    locale: 'id-ID',
    timezoneId: 'Asia/Makassar',
    geolocation: { latitude: -8.5486, longitude: 119.6827 },
    permissions: ['geolocation'],
    acceptDownloads: true,
    actionTimeout: 20_000,
    navigationTimeout: 30_000,
    // Opsional: pakai Chromium yang sudah terpasang di sistem (PW_CHROMIUM_PATH=/path/ke/chrome).
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
  },
  webServer: {
    command: 'npm run build:emulator && npm run preview:emulator',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    stdout: 'pipe',
  },
})
