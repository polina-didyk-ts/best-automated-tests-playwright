import { test, expect } from '@playwright/test';
import { loginStep } from '../steps/loginSteps';
import { setPage } from '../utils/pageContext';
import { USER } from '../testData/userData';
import { loginMessages } from '../testData/validationMessages';
import { homeLocators } from '../locators/homeLocators';
import { loginLocators } from '../locators/loginLocators';

test.beforeEach(async ({ page }) => {
  setPage(page); // один раз отдаём page шагам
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
      await loginStep('uaerrr', USER.password);
      await expect(page.getByTestId(loginLocators.formErrorTestId)).toHaveText(
        loginMessages.invalidCredentials,
      );
    },
  );

  test(
    'valid username, invalid password',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await loginStep(USER.username, '321');
      await expect(page.getByTestId(loginLocators.formErrorTestId)).toHaveText(
        loginMessages.invalidCredentials,
      );
    },
  );

  test(
    'invalid username, invalid password',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await loginStep('uaerrr', '321');
      await expect(page.getByTestId(loginLocators.formErrorTestId)).toHaveText(
        loginMessages.invalidCredentials,
      );
    },
  );
});
