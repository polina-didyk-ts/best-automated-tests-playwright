import { test, expect } from '@playwright/test';
import { loginStep } from '../steps/loginSteps';

test.describe('Login page', { tag: ['@ui', '@desktop', '@mobile', '@regression'] }, () => {
  test('valid all', { tag: '@smoke' }, async ({ page }) => {
    await loginStep(page, 'user', '123');
    await expect(page.getByText('Users and Addresses')).toBeVisible();
  });

  test('invalid username, valid password', async ({ page }) => {
    await loginStep(page, 'uaerrr', '123');
    await expect(page.getByText('Invalid username or password')).toBeVisible();
  });

  test('valid username, invalid password', async ({ page }) => {
    await loginStep(page, 'user', '321');
    await expect(page.getByText('Invalid username or password')).toBeVisible();
  });

  test('invalid username, invalid password', async ({ page }) => {
    await loginStep(page, 'uaerrr', '321');
    await expect(page.getByText('Invalid username or password')).toBeVisible();
  });
});
