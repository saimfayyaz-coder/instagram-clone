import { test as base, expect } from '@mobilewright/test';
import { FeedScreen } from '../screens/FeedScreen';
import { ForgotPasswordScreen } from '../screens/ForgotPasswordScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { TabBar } from '../screens/TabBar';
import { E2E_ENV } from './env';

type E2EFixtures = {
  loginScreen: LoginScreen;
  forgotPasswordScreen: ForgotPasswordScreen;
  tabBar: TabBar;
  feedScreen: FeedScreen;
  profileScreen: ProfileScreen;
  settingsScreen: SettingsScreen;
  /** Clears app storage, relaunches fresh, and waits for the Login screen. */
  startLoggedOut: () => Promise<void>;
  /** Starts logged out, signs in as the configured test user, and waits for main tabs. */
  startLoggedIn: () => Promise<void>;
};

export const test = base.extend<E2EFixtures>({
  loginScreen: async ({ screen }, use) => {
    await use(new LoginScreen(screen));
  },
  forgotPasswordScreen: async ({ screen }, use) => {
    await use(new ForgotPasswordScreen(screen));
  },
  tabBar: async ({ screen }, use) => {
    await use(new TabBar(screen));
  },
  feedScreen: async ({ screen }, use) => {
    await use(new FeedScreen(screen));
  },
  profileScreen: async ({ screen }, use) => {
    await use(new ProfileScreen(screen));
  },
  settingsScreen: async ({ screen }, use) => {
    await use(new SettingsScreen(screen));
  },
  startLoggedOut: async ({ app, device, screen, loginScreen }, use) => {
    // Auto-accept OS permission prompts (e.g. notifications) after clearing app data
    const onDialog = (dialog: { accept: () => Promise<void> }) => dialog.accept();
    screen.on('dialog', onDialog);

    await use(async () => {
      await app.clearData();
      await device.launchApp(app.bundleId, { noWaitAfter: true });
      // Retry launch once if Android dropped am start right after pm clear
      if (!(await loginScreen.identifierInput().isVisible({ timeout: 10_000 }))) {
        await device.launchApp(app.bundleId, { noWaitAfter: true });
      }
      await loginScreen.waitUntilVisible();
    });

    screen.off('dialog', onDialog);
  },
  startLoggedIn: async ({ startLoggedOut, loginScreen, tabBar }, use) => {
    await use(async () => {
      await startLoggedOut();
      await loginScreen.login(E2E_ENV.username, E2E_ENV.password);
      await tabBar.waitUntilVisible();
    });
  },
});

export { expect };
