import { Page } from '@playwright/test';

// Интерфейс: какие поля формы можно передать. «?» — поле необязательное.
export interface AddressFormData {
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

// Шаг: открыть форму Add Address с главной страницы
export async function openAddAddressFormStep(page: Page) {
  // .filter({ visible: true }): на мобильном пункт меню спрятан под бургером, берём видимую кнопку
  await page.getByTestId('addAddress-button').filter({ visible: true }).first().click();
}

// Шаг: заполнить форму Add Address.
// ?? '' — если поле не передали (undefined), заполняем пустой строкой.
export async function fillAddressFormStep(page: Page, data: AddressFormData) {
  // XPath: у полей формы нет data-testid, ищем по id
  await page.locator("//input[@id='Address_StreetAddress']").fill(data.street ?? '');
  await page.locator("//input[@id='Address_City']").fill(data.city ?? '');
  await page.locator("//input[@id='Address_State']").fill(data.state ?? '');
  await page.locator("//input[@id='Address_ZipCode']").fill(data.zipCode ?? '');
}

// Шаг: отправить форму Add Address (кнопка Create).
// XPath: у кнопки нет data-testid
export async function submitAddressFormStep(page: Page) {
  await page.locator("//button[@type='submit' and normalize-space()='Create']").click();
}
