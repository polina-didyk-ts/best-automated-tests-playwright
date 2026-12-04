import { test, expect } from '@playwright/test';
import { loginStep } from '../steps/loginSteps';
import { USER } from '../testData/userData';

test.describe('Login page', () => {
  test(
    'valid all',
    { tag: ['@ui', '@desktop', '@mobile', '@regression', '@smoke'] },
    async ({ page }) => {
      await loginStep(page, USER.username, USER.password);
      await expect(page.locator("//h1[normalize-space()='Users and Addresses']")).toBeVisible();
    },
  );

  test(
    'invalid username, valid password',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await loginStep(page, 'uaerrr', USER.password);
      await expect(page.getByTestId('form-error-msg')).toHaveText('Invalid username or password.');
    },
  );

  test(
    'valid username, invalid password',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await loginStep(page, USER.username, '321');
      await expect(page.getByTestId('form-error-msg')).toHaveText('Invalid username or password.');
    },
  );

  test(
    'invalid username, invalid password',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await loginStep(page, 'uaerrr', '321');
      await expect(page.getByTestId('form-error-msg')).toHaveText('Invalid username or password.');
    },
  );
});
