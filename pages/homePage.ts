import { Page } from '@playwright/test';

// Главная страница: стрелочные функции в константах, без класса и без конструктора (рекомендация ментора).
// page передаём параметром в каждую функцию.

export const clickAddAddress = async (page: Page) => {
  // .filter({ visible: true }): на мобильном пункт меню спрятан под бургером, берём видимую кнопку
  await page.getByTestId('addAddress-button').filter({ visible: true }).first().click();
};
