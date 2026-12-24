import { test } from '../support/fixtures';

test.describe('Navigation', () => {
  test('switches between Feed, Search, Notifications, and Profile', async ({
    startLoggedIn,
    tabBar,
    feedScreen,
    screen,
  }) => {
    await startLoggedIn();
    await feedScreen.waitUntilLoaded();

    await tabBar.openSearch();
    await tabBar.openFeed();

    await feedScreen.openNotifications();
    await screen.goBack();

    await tabBar.openProfile();
  });
});
