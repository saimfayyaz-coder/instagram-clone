import { test } from '../support/fixtures';

test.describe('Logout', () => {
  test('logs out from settings and returns to the login screen', async ({
    startLoggedIn,
    tabBar,
    profileScreen,
    settingsScreen,
    loginScreen,
  }) => {
    await startLoggedIn();

    await tabBar.openProfile();
    await profileScreen.openSettings();
    await settingsScreen.logout();

    await loginScreen.waitUntilVisible();
  });
});
