import fs from 'fs';
import path from 'path';

const PROJECT_ROOT = path.resolve(__dirname, '..', '..');

/**
 * Loads key=value pairs from a project-relative env file without overwriting
 * existing process.env variables (so CI secrets always win).
 */
export const loadEnvFile = (relativePath: string): void => {
  const filePath = path.join(PROJECT_ROOT, relativePath);
  if (!fs.existsSync(filePath)) {
    return;
  }

  fs.readFileSync(filePath, 'utf8')
    .split(/\r?\n/)
    .forEach((line: string) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) {
        return;
      }
      const match = trimmed.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/);
      if (match && process.env[match[1]] === undefined) {
        process.env[match[1]] = match[2];
      }
    });
};

// Ensure env files are loaded even when a helper is imported outside mobilewright.config.ts
loadEnvFile('e2e/.env.e2e');
const appEnv = process.env.APP_ENV ?? 'development';
loadEnvFile(`.env.${appEnv}`);

const required = (name: string): string => {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing ${name}. Add it to e2e/.env.e2e (see e2e/.env.e2e.example) or pass it via CI env vars.`,
    );
  }
  return value;
};

export const E2E_ENV = {
  get appEnv(): string {
    return process.env.APP_ENV ?? 'development';
  },
  get isProduction(): boolean {
    return (process.env.APP_ENV ?? 'development') === 'production';
  },
  get bundleId(): string {
    return process.env.APPLICATION_ID ?? 'com.instagram.dev';
  },
  get apiUrl(): string {
    return (process.env.API_URL ?? '').replace(/\/+$/, '');
  },
  get username(): string {
    return required('E2E_TEST_USERNAME');
  },
  get password(): string {
    return required('E2E_TEST_PASSWORD');
  },
};
