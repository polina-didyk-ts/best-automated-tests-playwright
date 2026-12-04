import { Page } from '@playwright/test';
import { loginLocators } from '../locators/loginLocators';
import { getPage } from '../utils/pageContext';

// Шаг: открыть страницу логина и войти.
// page необязательный: по умолчанию берётся общая страница из getPage()
export async function loginStep(username: string, password: string, page: Page = getPage()) {
  await page.goto('/Login?returnUrl=%2F');
  await page.locator(loginLocators.usernameInput).fill(username);
  await page.locator(loginLocators.passwordInput).fill(password);
  await page.locator(loginLocators.signInButton).click();
}
