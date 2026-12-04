import { Page } from '@playwright/test';

// Общая страница для всех шагов.
// Тест один раз вызывает setPage(page) в beforeEach, а шаги берут её через getPage().
// Безопасно: в одном воркере Playwright тесты идут строго по одному, и каждый тест ставит свою page.
let currentPage: Page | undefined;

export function setPage(page: Page) {
  currentPage = page;
}

export function getPage(): Page {
  if (!currentPage) {
    throw new Error('Page is not set: call setPage(page) in test.beforeEach');
  }
  return currentPage;
}
