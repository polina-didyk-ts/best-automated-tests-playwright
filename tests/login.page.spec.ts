import { test, expect } from '@playwright/test';
import { loginStep } from '../steps/loginSteps';
import { setPage } from '../utils/pageContext';
import { USER, INVALID_USER } from '../testData/userData';
import { loginMessages } from '../testData/validationMessages';
import { homeLocators } from '../locators/homeLocators';
import { loginLocators } from '../locators/loginLocators';

test.beforeEach(async ({ page }) => {
  setPage(page);
});

test.describe('Login page', () => {
  test(
    'valid all',
    { tag: ['@ui', '@desktop', '@mobile', '@regression', '@smoke'] },
    async ({ page }) => {
      await loginStep(USER.username, USER.password);
      await expect(page.locator(homeLocators.pageHeading)).toBeVisible();
    },
  );

  test(
    'invalid username, valid password',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await loginStep(INVALID_USER.username, USER.password);
      await expect(page.getByTestId(loginLocators.formErrorTestId)).toHaveText(
        loginMessages.invalidCredentials,
      );
    },
  );

  test(
    'valid username, invalid password',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await loginStep(USER.username, INVALID_USER.password);
      await expect(page.getByTestId(loginLocators.formErrorTestId)).toHaveText(
        loginMessages.invalidCredentials,
      );
    },
  );

  test(
    'invalid username, invalid password',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await loginStep(INVALID_USER.username, INVALID_USER.password);
      await expect(page.getByTestId(loginLocators.formErrorTestId)).toHaveText(
        loginMessages.invalidCredentials,
      );
    },
  );
});
