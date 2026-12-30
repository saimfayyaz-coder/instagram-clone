import { expect, type Screen } from 'mobilewright';
import { TEST_IDS } from '../../src/shared/constants/testIds';
import { TEST_DATA } from '../support/testData';

/** Page Object for the bottom tab bar and top-level tab navigation. */
export class TabBar {
  constructor(private readonly screen: Screen) {}

  readonly feedTab = () => this.screen.getByTestId(TEST_IDS.TABS.FEED);
  readonly searchTab = () => this.screen.getByTestId(TEST_IDS.TABS.SEARCH);
  readonly profileTab = () => this.screen.getByTestId(TEST_IDS.TABS.PROFILE);

  async waitUntilVisible(): Promise<void> {
    await expect(this.feedTab()).toBeVisible({
      timeout: TEST_DATA.TIMEOUTS.API_ACTION,
    });
  }

  async openFeed(): Promise<void> {
    await this.feedTab().tap();
  }

  async openSearch(): Promise<void> {
    await this.searchTab().tap();
    await expect(this.screen.getByTestId(TEST_IDS.SEARCH.INPUT)).toBeVisible();
  }

  async openProfile(): Promise<void> {
    await this.profileTab().tap();
    await expect(this.screen.getByTestId(TEST_IDS.HEADER.MENU)).toBeVisible();
  }
}
