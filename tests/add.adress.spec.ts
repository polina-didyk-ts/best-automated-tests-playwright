import { test, expect } from '@playwright/test';
import { loginStep } from '../steps/loginSteps';
import { deleteAddressesByStreet } from '../apiHelpers/addressApi';
import { openAddAddressFormStep, fillAddressFormStep } from '../steps/addressSteps';
import { validAddressForm } from '../testData/addressData';

let createdStreets: string[] = [];

test.beforeEach(async ({ page }) => {
  await loginStep(page, 'user', '123');
});

test.afterEach(async ({ request }) => {
  await deleteAddressesByStreet(request, createdStreets);
  createdStreets = [];
});

test.describe(
  'Add Address form: critical functionality',
  { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
  () => {
    test('Add Address page opens successfully', { tag: '@smoke' }, async ({ page }) => {
      await openAddAddressFormStep(page);
      await expect(page.getByRole('heading', { name: 'Add Address' })).toBeVisible();
    });

    test('Address can be created with valid data', { tag: '@smoke' }, async ({ page }) => {
      const street = `Test St ${Date.now()}`;
      createdStreets.push(street);

      await openAddAddressFormStep(page);
      await fillAddressFormStep(page, { ...validAddressForm, street });
      await page.getByRole('button', { name: 'Create' }).click();
      await expect(page.getByTestId('table-Addresses').getByText(street)).toBeVisible();
    });

    test('Street Address field is required', async ({ page }) => {
      await openAddAddressFormStep(page);
      await fillAddressFormStep(page, validAddressForm);
      await page.getByRole('button', { name: 'Create' }).click();
      await expect(page.getByText('Street Address is required')).toBeVisible();
    });

    test('City field is required', async ({ page }) => {
      await openAddAddressFormStep(page);
      await fillAddressFormStep(page, { ...validAddressForm, street: '123 Main Street', city: '' });
      await page.getByRole('button', { name: 'Create' }).click();
      await expect(page.getByText('City is required')).toBeVisible();
    });

    test('State field is required', async ({ page }) => {
      await openAddAddressFormStep(page);
      await fillAddressFormStep(page, {
        ...validAddressForm,
        street: '123 Main Street',
        state: '',
      });
      await page.getByRole('button', { name: 'Create' }).click();
      await expect(page.getByText('State is required')).toBeVisible();
    });

    test('Zip Code field is required', async ({ page }) => {
      await openAddAddressFormStep(page);
      await fillAddressFormStep(page, {
        ...validAddressForm,
        street: '123 Main Street',
        zipCode: '',
      });
      await page.getByRole('button', { name: 'Create' }).click();
      await expect(page.getByText('Zip Code is required')).toBeVisible();
    });

    test('Address cannot be created with invalid data', async ({ page }) => {
      await openAddAddressFormStep(page);
      await fillAddressFormStep(page, {
        ...validAddressForm,
        street: '123 Main Street',
        zipCode: 'qwerty',
      });
      await page.getByRole('button', { name: 'Create' }).click();
      await expect(page.getByText('Zip Code is incorrect')).toBeVisible();
    });

    test('Cancel button cancels address creation', { tag: '@smoke' }, async ({ page }) => {
      await openAddAddressFormStep(page);
      await fillAddressFormStep(page, { ...validAddressForm, street: '123 Main Street' });
      await page.getByRole('link', { name: 'Cancel' }).click();
      await expect(page.getByText('Users and Addresses')).toBeVisible();
    });

    test.describe('Street Address. Boundary Value Analysis', () => {
      test('Minimum allowed length of 5 characters', async ({ page }) => {
        const street = `${Date.now()}`.slice(-5); // unique, exactly 5 characters
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(
          page.getByTestId('table-Addresses').getByText(street, { exact: true }),
        ).toBeVisible();
      });

      test('Shorter than the minimum of 5 characters', async ({ page }) => {
        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street: '12 S' });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(page.getByText('Street Address is too short')).toBeVisible();
      });

      test('Maximum allowed length of 30 characters', async ({ page }) => {
        const street = `Test St ${Date.now()}`.padEnd(30, 'x');
        createdStreets.push(street);
        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(
          page.getByTestId('table-Addresses').getByText(street, { exact: true }),
        ).toBeVisible();
      });

      test('Longer than the maximum of 30 characters', async ({ page }) => {
        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { street: '1234567890123456789012345678901' });
        await expect(page.getByRole('textbox', { name: 'Street Address' })).toHaveValue(
          '123456789012345678901234567890',
        );
      });
    });

    test.describe('City. Boundary Value Analysis', () => {
      test('Minimum allowed length of 3 characters', async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, city: 'Wro' });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(
          page.getByTestId('table-Addresses').getByText(street, { exact: true }),
        ).toBeVisible();
      });

      test('Shorter than the minimum of 3 characters', async ({ page }) => {
        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, city: 'W' });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(page.getByText('City is too short')).toBeVisible();
      });

      test('Maximum allowed length of 15 characters', async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, city: 'Wroclaw Cityyyy' });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(
          page.getByTestId('table-Addresses').getByText(street, { exact: true }),
        ).toBeVisible();
      });

      test('Longer than the maximum of 15 characters', async ({ page }) => {
        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { city: 'Wroclaw Cityyyyy' });
        await expect(page.getByRole('textbox', { name: 'City' })).toHaveValue('Wroclaw Cityyyy');
      });
    });

    test.describe('State. Boundary Value Analysis', () => {
      test('Minimum allowed length of 2 characters', async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(
          page.getByTestId('table-Addresses').getByText(street, { exact: true }),
        ).toBeVisible();
      });

      test('Shorter than the minimum of 2 characters', async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, state: 'N' });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(page.getByText('State is too short')).toBeVisible();
      });

      test('Maximum allowed length of 15 characters', async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, state: 'North Carolina1' });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(
          page.getByTestId('table-Addresses').getByText(street, { exact: true }),
        ).toBeVisible();
      });

      test('Longer than the maximum of 15 characters', async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, state: 'North Carolina12' });
        await expect(page.getByRole('textbox', { name: 'State' })).toHaveValue('North Carolina1');
      });
    });

    test.describe('Zip Code. Boundary Value Analysis', () => {
      test('5-digit format: exactly 5 digits', async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '11211' });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(
          page.getByTestId('table-Addresses').getByText(street, { exact: true }),
        ).toBeVisible();
      });

      test('5-digit format: 4 digits', async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '1121' });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(page.getByText('Zip Code is incorrect')).toBeVisible();
      });

      test('5-digit format: 6 digits', async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '112111' });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(page.getByText('Zip Code is incorrect')).toBeVisible();
      });

      test('9-digit format: exactly 9 digits', async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '112110000' });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(
          page.getByTestId('table-Addresses').getByText(street, { exact: true }),
        ).toBeVisible();
      });

      test('9-digit format: 8 digits', async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '11211000' });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(page.getByText('Zip Code is incorrect')).toBeVisible();
      });

      test('9-digit format: 10 digits', async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '1121100001' });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(page.getByText('Zip Code is incorrect')).toBeVisible();
      });

      test('5-4 format: 5 digits, dash, 4 digits', async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '11211-0000' });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(
          page.getByTestId('table-Addresses').getByText(street, { exact: true }),
        ).toBeVisible();
      });

      test('5-4 format: 3 digits after dash', async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '11211-000' });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(page.getByText('Zip Code is incorrect')).toBeVisible();
      });

      test('5-4 format: 5 digits after dash', async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '11211-00001' });
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(page.getByText('Zip Code is incorrect')).toBeVisible();
      });
    });
  },
);
