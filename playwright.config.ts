import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.GALLIUM_PW_PORT || 4178);
const SOFTWARE_RENDERER_TIMEOUT = 60_000;

export default defineConfig({
  testDir: 'test/browser',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  use: {
    baseURL: 'http://127.0.0.1:' + PORT,
    trace: 'retain-on-failure'
  },
  webServer: {
    command: 'node test/browser/server.mjs',
    url: 'http://127.0.0.1:' + PORT + '/test/browser/harness.html',
    reuseExistingServer: !process.env.CI,
    timeout: 20_000
  },
  projects: [
    {
      name: 'chromium',
      timeout: SOFTWARE_RENDERER_TIMEOUT,
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: { args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }
      }
    },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } }
  ]
});
