import { expect, type Screen } from 'mobilewright';
import { TEST_IDS } from '../../src/shared/constants/testIds';
import { TEST_DATA } from '../support/testData';

/** Page Object for the Forgot Password screen. */
export class ForgotPasswordScreen {
  constructor(private readonly screen: Screen) {}

  readonly identifierInput = () =>
    this.screen.getByTestId(TEST_IDS.FORGOT_PASSWORD.IDENTIFIER_INPUT);

  async waitUntilVisible(): Promise<void> {
    await expect(this.identifierInput()).toBeVisible({
      timeout: TEST_DATA.TIMEOUTS.API_ACTION,
    });
  }
}
