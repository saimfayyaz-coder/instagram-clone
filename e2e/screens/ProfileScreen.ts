import { expect, type Screen } from 'mobilewright';
import { TEST_IDS } from '../../src/shared/constants/testIds';
import { TEST_DATA } from '../support/testData';

/** Page Object for the Profile screen. */
export class ProfileScreen {
  constructor(private readonly screen: Screen) {}

  readonly menuButton = () => this.screen.getByTestId(TEST_IDS.HEADER.MENU);

  async openSettings(): Promise<void> {
    await expect(this.menuButton()).toBeVisible({
      timeout: TEST_DATA.TIMEOUTS.API_ACTION,
    });
    await this.menuButton().tap();
  }
}
