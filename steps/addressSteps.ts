import { Page } from '@playwright/test';
import { clickAddAddress } from '../pages/homePage';
import { AddressFormData, fillForm } from '../pages/addAddressPage';

// Шаги пользователя с адресами: стрелочные функции в константах, без класса (рекомендация ментора).

export const openAddAddressFormStep = async (page: Page) => {
  await clickAddAddress(page);
};

export const fillAddressFormStep = async (page: Page, data: AddressFormData) => {
  await fillForm(page, data);
};
