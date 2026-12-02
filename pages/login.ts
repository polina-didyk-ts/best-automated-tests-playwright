import { Page } from '@playwright/test';

// Страница логина: стрелочные функции в константах, без класса и без конструктора (рекомендация ментора).
// page передаём параметром в каждую функцию.

export const openLoginPage = async (page: Page) => {
  await page.goto('https://traineeautomation.azurewebsites.net/Login?returnUrl=%2F');
};

export const submitLoginForm = async (page: Page, username: string, password: string) => {
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
};
