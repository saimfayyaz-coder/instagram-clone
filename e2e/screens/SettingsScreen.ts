import { expect, type Screen } from 'mobilewright';
import { TEST_IDS } from '../../src/shared/constants/testIds';
import { TEST_DATA } from '../support/testData';

/** Page Object for the Settings screen. */
export class SettingsScreen {
  constructor(private readonly screen: Screen) {}

  readonly logoutRow = () => this.screen.getByTestId(TEST_IDS.SETTINGS.LOGOUT);
  readonly logoutConfirm = () => this.screen.getByTestId(TEST_IDS.SETTINGS.LOGOUT_CONFIRM);

  async logout(): Promise<void> {
    await expect(this.logoutRow()).toBeVisible({
      timeout: TEST_DATA.TIMEOUTS.API_ACTION,
    });
    await this.logoutRow().tap();

    await expect(this.logoutConfirm()).toBeVisible();
    await this.logoutConfirm().tap();
  }
}
