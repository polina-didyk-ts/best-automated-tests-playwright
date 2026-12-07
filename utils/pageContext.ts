import { Page } from '@playwright/test';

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
