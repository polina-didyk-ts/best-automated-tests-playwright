import { Page } from '@playwright/test';
import { AddressFormData } from '../dto/addressForm.dto';
import { homeLocators } from '../locators/homeLocators';
import { addAddressLocators } from '../locators/addAddressLocators';
import { getPage } from '../utils/pageContext';

export async function openAddAddressFormStep(page: Page = getPage()) {
  // ждём полной загрузки главной после логина: клик в недогруженную страницу на iPhone иногда теряется
  await page.waitForLoadState('load');
  await page.locator(homeLocators.addAddressButton).click();
  await page.waitForURL('**/Forms/Address/AddAddress');
}

export async function fillAddressFormStep(data: AddressFormData, page: Page = getPage()) {
  await page.locator(addAddressLocators.streetInput).fill(data.street ?? '');
  await page.locator(addAddressLocators.cityInput).fill(data.city ?? '');
  await page.locator(addAddressLocators.stateInput).fill(data.state ?? '');
  await page.locator(addAddressLocators.zipCodeInput).fill(data.zipCode ?? '');
}

export async function submitAddressFormStep(page: Page = getPage()) {
  await page.locator(addAddressLocators.createButton).click();
}
