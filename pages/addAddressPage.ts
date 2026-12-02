import { Page } from '@playwright/test';

// Интерфейс: какие поля формы можно передать. «?» — поле необязательное.
export interface AddressFormData {
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

// Заполняет форму Add Address.
// ?? '' — если поле не передали (undefined), заполняем пустой строкой.
export const fillForm = async (page: Page, data: AddressFormData) => {
  await page.getByRole('textbox', { name: 'Street Address' }).fill(data.street ?? '');
  await page.getByRole('textbox', { name: 'City' }).fill(data.city ?? '');
  await page.getByRole('textbox', { name: 'State' }).fill(data.state ?? '');
  await page.getByRole('textbox', { name: 'Zip Code' }).fill(data.zipCode ?? '');
};
