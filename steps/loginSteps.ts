import { Page } from '@playwright/test';

// Шаг: открыть страницу логина и войти
export async function loginStep(page: Page, username: string, password: string) {
  await page.goto('/Login?returnUrl=%2F');
  // XPath: у обоих полей одинаковый data-testid="input", ищем по id
  await page.locator("//input[@id='Username']").fill(username);
  await page.locator("//input[@id='Password']").fill(password);
  // XPath: у кнопки Sign in нет data-testid
  await page.locator("//button[@type='submit' and normalize-space()='Sign in']").click();
}
