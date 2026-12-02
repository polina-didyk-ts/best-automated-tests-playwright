import { Page } from '@playwright/test';
import { openLoginPage, submitLoginForm } from '../pages/login';

// Шаг: открыть страницу логина и войти
export const loginStep = async (page: Page, username: string, password: string) => {
  await openLoginPage(page);
  await submitLoginForm(page, username, password);
};
