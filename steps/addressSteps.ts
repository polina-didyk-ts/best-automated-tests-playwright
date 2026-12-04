import { Page } from '@playwright/test';
import { AddressFormData } from '../dto/addressForm.dto';
import { homeLocators } from '../locators/homeLocators';
import { addAddressLocators } from '../locators/addAddressLocators';
import { getPage } from '../utils/pageContext';

// Во всех шагах page необязательный: по умолчанию берётся общая страница из getPage()

// Шаг: открыть форму Add Address с главной страницы
export async function openAddAddressFormStep(page: Page = getPage()) {
  // .filter({ visible: true }): на мобильном пункт меню спрятан под бургером, берём видимую кнопку
  await page
    .getByTestId(homeLocators.addAddressButtonTestId)
    .filter({ visible: true })
    .first()
    .click();
}

// Шаг: заполнить форму Add Address.
// ?? '' — если поле не передали (undefined), заполняем пустой строкой.
export async function fillAddressFormStep(data: AddressFormData, page: Page = getPage()) {
  await page.locator(addAddressLocators.streetInput).fill(data.street ?? '');
  await page.locator(addAddressLocators.cityInput).fill(data.city ?? '');
  await page.locator(addAddressLocators.stateInput).fill(data.state ?? '');
  await page.locator(addAddressLocators.zipCodeInput).fill(data.zipCode ?? '');
}

// Шаг: отправить форму Add Address (кнопка Create)
export async function submitAddressFormStep(page: Page = getPage()) {
  await page.locator(addAddressLocators.createButton).click();
}
