import { expect, type Screen } from 'mobilewright';
import { TEST_IDS, TEST_ID_ERROR_SUFFIX } from '../../src/shared/constants/testIds';
import { TEST_DATA } from '../support/testData';

const ids = TEST_IDS.LOGIN;

/** Page Object for the Login screen. */
export class LoginScreen {
  constructor(private readonly screen: Screen) {}

  readonly identifierInput = () => this.screen.getByTestId(ids.IDENTIFIER_INPUT);
  readonly passwordInput = () => this.screen.getByTestId(ids.PASSWORD_INPUT);
  readonly submitButton = () => this.screen.getByTestId(ids.SUBMIT_BUTTON);
  readonly forgotPasswordButton = () => this.screen.getByTestId(ids.FORGOT_PASSWORD_BUTTON);
  readonly identifierError = () =>
    this.screen.getByTestId(`${ids.IDENTIFIER_INPUT}${TEST_ID_ERROR_SUFFIX}`);
  readonly passwordError = () =>
    this.screen.getByTestId(`${ids.PASSWORD_INPUT}${TEST_ID_ERROR_SUFFIX}`);

  async waitUntilVisible(): Promise<void> {
    await expect(this.identifierInput()).toBeVisible({
      timeout: TEST_DATA.TIMEOUTS.APP_LAUNCH,
    });
  }

  async expectVisible(): Promise<void> {
    await expect(this.identifierInput()).toBeVisible();
    await expect(this.submitButton()).toBeVisible();
  }

  async login(username: string, password: string): Promise<void> {
    await this.identifierInput().fill(username);
    await this.passwordInput().fill(password, { mask: true });
    await this.submitButton().tap();
  }

  async submitEmpty(): Promise<void> {
    if (await this.identifierInput().getValue()) {
      await this.identifierInput().clear();
    }
    if (await this.passwordInput().getValue()) {
      await this.passwordInput().clear();
    }
    await this.screen.keyboard.hide();
    await this.submitButton().tap();
  }

  async openForgotPassword(): Promise<void> {
    await this.screen.keyboard.hide();
    await this.forgotPasswordButton().tap();
  }
}
