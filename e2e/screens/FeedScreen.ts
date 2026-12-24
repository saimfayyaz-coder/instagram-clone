import { expect, type Screen } from 'mobilewright';
import { TEST_IDS } from '../../src/shared/constants/testIds';
import { TEST_DATA } from '../support/testData';

/** Page Object for the Home Feed screen. */
export class FeedScreen {
  constructor(private readonly screen: Screen) {}

  readonly list = () => this.screen.getByTestId(TEST_IDS.FEED.LIST);
  readonly firstPost = () => this.screen.getByTestId(TEST_IDS.FEED.POST).first();
  readonly firstLikeButton = () => this.screen.getByTestId(TEST_IDS.FEED.LIKE_BUTTON).first();
  readonly notificationsButton = () => this.screen.getByTestId(TEST_IDS.HEADER.NOTIFICATIONS);

  async waitUntilLoaded(): Promise<void> {
    await expect(this.list()).toBeVisible({
      timeout: TEST_DATA.TIMEOUTS.API_ACTION,
    });
  }

  async waitUntilFirstPostLoaded(): Promise<void> {
    await expect(this.firstLikeButton()).toBeVisible({
      timeout: TEST_DATA.TIMEOUTS.API_ACTION,
    });
  }

  async toggleFirstLike(): Promise<void> {
    await this.firstLikeButton().tap();
  }

  async openNotifications(): Promise<void> {
    await this.notificationsButton().tap();
    await expect(this.screen.getByTestId(TEST_IDS.NOTIFICATIONS.LIST)).toBeVisible({
      timeout: TEST_DATA.TIMEOUTS.API_ACTION,
    });
  }
}
