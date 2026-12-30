import { test, expect } from '../support/fixtures';
import { E2E_ENV } from '../support/env';
import { TEST_DATA } from '../support/testData';

// Runs sequentially in one app session: validation -> wrong password -> forgot password -> valid login
test.describe('Login', () => {
  test('validates required fields, wrong password, forgot password nav, and signs in', async ({
    startLoggedOut,
    loginScreen,
    forgotPasswordScreen,
    tabBar,
    screen,
  }) => {
    await startLoggedOut();

    // 1. Empty form validation
    await loginScreen.submitEmpty();
    await expect(loginScreen.identifierError()).toBeVisible();
    await expect(loginScreen.passwordError()).toBeVisible();

    // 2. Forgot password navigation & back
    await loginScreen.openForgotPassword();
    await forgotPasswordScreen.waitUntilVisible();
    await screen.goBack();
    await loginScreen.expectVisible();

    // 3. Wrong password inline error
    await loginScreen.login(E2E_ENV.username, TEST_DATA.INVALID_PASSWORD);
    await expect(loginScreen.passwordError()).toBeVisible({
      timeout: TEST_DATA.TIMEOUTS.API_ACTION,
    });

    // 4. Valid login with pre-existing test user
    await loginScreen.login(E2E_ENV.username, E2E_ENV.password);
    await tabBar.waitUntilVisible();
  });
});
