import { test, expect } from '../support/fixtures';
import { E2E_ENV } from '../support/env';

test.describe('Feed @writes', () => {
  test('toggles like on the first post and restores initial state', async ({
    startLoggedIn,
    feedScreen,
  }) => {
    test.skip(E2E_ENV.isProduction, 'Skip write actions against production');

    await startLoggedIn();
    await feedScreen.waitUntilFirstPostLoaded();

    const likeButton = feedScreen.firstLikeButton();
    const wasSelected = await likeButton.isSelected();

    await feedScreen.toggleFirstLike();
    if (wasSelected) {
      await expect(likeButton).not.toBeSelected();
    } else {
      await expect(likeButton).toBeSelected();
    }

    // Restore initial state so the shared test user's feed stays clean
    await feedScreen.toggleFirstLike();
    if (wasSelected) {
      await expect(likeButton).toBeSelected();
    } else {
      await expect(likeButton).not.toBeSelected();
    }
  });
});
