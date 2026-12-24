import fs from 'fs';
import { defineConfig } from 'mobilewright';
import { loadEnvFile } from './e2e/support/env.ts';

type AppEnv = 'development' | 'staging' | 'production';

// 1. Load E2E-only secrets/credentials first (may also set APP_ENV locally; CI env vars still win)
loadEnvFile('e2e/.env.e2e');

const rawEnv = process.env.APP_ENV ?? 'development';
const appEnv: AppEnv =
  rawEnv === 'staging' || rawEnv === 'production' ? rawEnv : 'development';

// 2. Load app flavor config (.env.development | .env.staging | .env.production) for APPLICATION_ID & API_URL
loadEnvFile(`.env.${appEnv}`);

const flavorByEnv: Record<AppEnv, string> = {
  development: 'dev',
  staging: 'stage',
  production: 'prod',
};

const flavor = flavorByEnv[appEnv];
const bundleId = process.env.APPLICATION_ID ?? 'com.instagram.dev';
const androidApk = `android/app/build/outputs/apk/${flavor}/release/app-${flavor}-release.apk`;

export default defineConfig({
  testDir: './e2e/flows',
  timeout: 60_000,
  autoAppLaunch: false,
  forbidOnly: appEnv !== 'development',
  retries: appEnv === 'development' ? 0 : 1,
  // Keep workers at 1 when sharing a single pre-existing test account
  workers: 1,
  viewTree: 'on-failure',
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    animations: 'off',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'android',
      use: {
        platform: 'android',
        bundleId,
        ...(fs.existsSync(androidApk) ? { installApps: androidApk } : {}),
      },
    },
    {
      name: 'ios',
      use: {
        platform: 'ios',
        bundleId,
        deviceName: /iPhone/,
      },
    },
  ],
});
