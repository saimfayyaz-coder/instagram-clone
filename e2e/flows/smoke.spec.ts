import { test } from '../support/fixtures';

test.describe('Smoke @smoke', () => {
  test('launches the app and shows the login screen', async ({
    startLoggedOut,
    loginScreen,
  }) => {
    await startLoggedOut();
    await loginScreen.expectVisible();
  });

  test('signs in as the test user and loads the feed', async ({
    startLoggedIn,
    feedScreen,
  }) => {
    await startLoggedIn();
    await feedScreen.waitUntilLoaded();
  });
});
