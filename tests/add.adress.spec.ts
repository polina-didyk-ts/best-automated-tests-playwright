import { test, expect } from '@playwright/test';
import { loginStep } from '../steps/loginSteps';
import { USER } from '../testData/userData';
import { deleteAddressesByStreet } from '../apiHelpers/addressApi';
import {
  openAddAddressFormStep,
  fillAddressFormStep,
  submitAddressFormStep,
} from '../steps/addressSteps';
import { validAddressForm } from '../testData/addressData';

let createdStreets: string[] = [];

test.beforeEach(async ({ page }) => {
  await loginStep(page, USER.username, USER.password);
});

test.afterEach(async ({ request }) => {
  await deleteAddressesByStreet(request, createdStreets);
  createdStreets = [];
});

test.describe('Add Address form: critical functionality', () => {
  test(
    'Add Address page opens successfully',
    { tag: ['@ui', '@desktop', '@mobile', '@regression', '@smoke'] },
    async ({ page }) => {
      await openAddAddressFormStep(page);
      await expect(page.locator("//h3[normalize-space()='Add Address']")).toBeVisible();
    },
  );

  test(
    'Address can be created with valid data',
    { tag: ['@ui', '@desktop', '@mobile', '@regression', '@smoke'] },
    async ({ page }) => {
      const street = `Test St ${Date.now()}`;
      createdStreets.push(street);

      await openAddAddressFormStep(page);
      await fillAddressFormStep(page, { ...validAddressForm, street });
      await submitAddressFormStep(page);
      await expect(
        page.getByTestId('td-StreetAddress').getByText(street, { exact: true }),
      ).toBeVisible();
    },
  );

  test(
    'Street Address field is required',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await openAddAddressFormStep(page);
      await fillAddressFormStep(page, validAddressForm);
      await submitAddressFormStep(page);
      await expect(page.locator("//span[@data-valmsg-for='Address.StreetAddress']")).toHaveText(
        'Street Address is required',
      );
    },
  );

  test(
    'City field is required',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await openAddAddressFormStep(page);
      await fillAddressFormStep(page, { ...validAddressForm, street: '123 Main Street', city: '' });
      await submitAddressFormStep(page);
      await expect(page.locator("//span[@data-valmsg-for='Address.City']")).toHaveText(
        'City is required',
      );
    },
  );

  test(
    'State field is required',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await openAddAddressFormStep(page);
      await fillAddressFormStep(page, {
        ...validAddressForm,
        street: '123 Main Street',
        state: '',
      });
      await submitAddressFormStep(page);
      await expect(page.locator("//span[@data-valmsg-for='Address.State']")).toHaveText(
        'State is required',
      );
    },
  );

  test(
    'Zip Code field is required',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await openAddAddressFormStep(page);
      await fillAddressFormStep(page, {
        ...validAddressForm,
        street: '123 Main Street',
        zipCode: '',
      });
      await submitAddressFormStep(page);
      await expect(page.locator("//span[@data-valmsg-for='Address.ZipCode']")).toHaveText(
        'Zip Code is required',
      );
    },
  );

  test(
    'Address cannot be created with invalid data',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await openAddAddressFormStep(page);
      await fillAddressFormStep(page, {
        ...validAddressForm,
        street: '123 Main Street',
        zipCode: 'qwerty',
      });
      await submitAddressFormStep(page);
      await expect(page.locator("//span[@data-valmsg-for='Address.ZipCode']")).toHaveText(
        'Zip Code is incorrect',
      );
    },
  );

  test(
    'Cancel button cancels address creation',
    { tag: ['@ui', '@desktop', '@mobile', '@regression', '@smoke'] },
    async ({ page }) => {
      await openAddAddressFormStep(page);
      await fillAddressFormStep(page, { ...validAddressForm, street: '123 Main Street' });
      await page.locator("//a[normalize-space()='Cancel']").click();
      await expect(page.locator("//h1[normalize-space()='Users and Addresses']")).toBeVisible();
    },
  );

  test.describe('Street Address. Boundary Value Analysis', () => {
    test(
      'Minimum allowed length of 5 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`.slice(-5); // unique, exactly 5 characters
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street });
        await submitAddressFormStep(page);
        await expect(
          page.getByTestId('td-StreetAddress').getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      'Shorter than the minimum of 5 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street: '12 S' });
        await submitAddressFormStep(page);
        await expect(page.locator("//span[@data-valmsg-for='Address.StreetAddress']")).toHaveText(
          'Street Address is too short',
        );
      },
    );

    test(
      'Maximum allowed length of 30 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `Test St ${Date.now()}`.padEnd(30, 'x');
        createdStreets.push(street);
        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street });
        await submitAddressFormStep(page);
        await expect(
          page.getByTestId('td-StreetAddress').getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      'Longer than the maximum of 30 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { street: '1234567890123456789012345678901' });
        await expect(page.locator("//input[@id='Address_StreetAddress']")).toHaveValue(
          '123456789012345678901234567890',
        );
      },
    );
  });

  test.describe('City. Boundary Value Analysis', () => {
    test(
      'Minimum allowed length of 3 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, city: 'Wro' });
        await submitAddressFormStep(page);
        await expect(
          page.getByTestId('td-StreetAddress').getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      'Shorter than the minimum of 3 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, city: 'W' });
        await submitAddressFormStep(page);
        await expect(page.locator("//span[@data-valmsg-for='Address.City']")).toHaveText(
          'City is too short',
        );
      },
    );

    test(
      'Maximum allowed length of 15 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, city: 'Wroclaw Cityyyy' });
        await submitAddressFormStep(page);
        await expect(
          page.getByTestId('td-StreetAddress').getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      'Longer than the maximum of 15 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { city: 'Wroclaw Cityyyyy' });
        await expect(page.locator("//input[@id='Address_City']")).toHaveValue('Wroclaw Cityyyy');
      },
    );
  });

  test.describe('State. Boundary Value Analysis', () => {
    test(
      'Minimum allowed length of 2 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street });
        await submitAddressFormStep(page);
        await expect(
          page.getByTestId('td-StreetAddress').getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      'Shorter than the minimum of 2 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, state: 'N' });
        await submitAddressFormStep(page);
        await expect(page.locator("//span[@data-valmsg-for='Address.State']")).toHaveText(
          'State is too short',
        );
      },
    );

    test(
      'Maximum allowed length of 15 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, state: 'North Carolina1' });
        await submitAddressFormStep(page);
        await expect(
          page.getByTestId('td-StreetAddress').getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      'Longer than the maximum of 15 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, state: 'North Carolina12' });
        await expect(page.locator("//input[@id='Address_State']")).toHaveValue('North Carolina1');
      },
    );
  });

  test.describe('Zip Code. Boundary Value Analysis', () => {
    test(
      '5-digit format: exactly 5 digits',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '11211' });
        await submitAddressFormStep(page);
        await expect(
          page.getByTestId('td-StreetAddress').getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      '5-digit format: 4 digits',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '1121' });
        await submitAddressFormStep(page);
        await expect(page.locator("//span[@data-valmsg-for='Address.ZipCode']")).toHaveText(
          'Zip Code is incorrect',
        );
      },
    );

    test(
      '5-digit format: 6 digits',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '112111' });
        await submitAddressFormStep(page);
        await expect(page.locator("//span[@data-valmsg-for='Address.ZipCode']")).toHaveText(
          'Zip Code is incorrect',
        );
      },
    );

    test(
      '9-digit format: exactly 9 digits',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '112110000' });
        await submitAddressFormStep(page);
        await expect(
          page.getByTestId('td-StreetAddress').getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      '9-digit format: 8 digits',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '11211000' });
        await submitAddressFormStep(page);
        await expect(page.locator("//span[@data-valmsg-for='Address.ZipCode']")).toHaveText(
          'Zip Code is incorrect',
        );
      },
    );

    test(
      '9-digit format: 10 digits',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '1121100001' });
        await submitAddressFormStep(page);
        await expect(page.locator("//span[@data-valmsg-for='Address.ZipCode']")).toHaveText(
          'Zip Code is incorrect',
        );
      },
    );

    test(
      '5-4 format: 5 digits, dash, 4 digits',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '11211-0000' });
        await submitAddressFormStep(page);
        await expect(
          page.getByTestId('td-StreetAddress').getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      '5-4 format: 3 digits after dash',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '11211-000' });
        await submitAddressFormStep(page);
        await expect(page.locator("//span[@data-valmsg-for='Address.ZipCode']")).toHaveText(
          'Zip Code is incorrect',
        );
      },
    );

    test(
      '5-4 format: 5 digits after dash',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep(page);
        await fillAddressFormStep(page, { ...validAddressForm, street, zipCode: '11211-00001' });
        await submitAddressFormStep(page);
        await expect(page.locator("//span[@data-valmsg-for='Address.ZipCode']")).toHaveText(
          'Zip Code is incorrect',
        );
      },
    );
  });
});
