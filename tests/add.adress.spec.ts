import { test, expect } from '@playwright/test';
import { loginStep } from '../steps/loginSteps';
import { setPage } from '../utils/pageContext';
import { USER } from '../testData/userData';
import { deleteAddressesByStreet } from '../apiHelpers/addressApi';
import {
  openAddAddressFormStep,
  fillAddressFormStep,
  submitAddressFormStep,
} from '../steps/addressSteps';
import { validAddressForm, STREET } from '../testData/addressData';
import { addressMessages } from '../testData/validationMessages';
import { homeLocators } from '../locators/homeLocators';
import { addAddressLocators } from '../locators/addAddressLocators';

let createdStreets: string[] = [];

test.beforeEach(async ({ page }) => {
  setPage(page); // один раз отдаём page шагам
  await loginStep(USER.username, USER.password);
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
      await openAddAddressFormStep();
      await expect(page.locator(addAddressLocators.pageHeading)).toBeVisible();
    },
  );

  test(
    'Address can be created with valid data',
    { tag: ['@ui', '@desktop', '@mobile', '@regression', '@smoke'] },
    async ({ page }) => {
      const street = `Test St ${Date.now()}`;
      createdStreets.push(street);

      await openAddAddressFormStep();
      await fillAddressFormStep({ ...validAddressForm, street });
      await submitAddressFormStep();
      await expect(
        page.getByTestId(homeLocators.streetCellTestId).getByText(street, { exact: true }),
      ).toBeVisible();
    },
  );

  test(
    'Street Address field is required',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await openAddAddressFormStep();
      await fillAddressFormStep(validAddressForm);
      await submitAddressFormStep();
      await expect(page.locator(addAddressLocators.streetError)).toHaveText(
        addressMessages.streetRequired,
      );
    },
  );

  test(
    'City field is required',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await openAddAddressFormStep();
      await fillAddressFormStep({ ...validAddressForm, street: STREET, city: '' });
      await submitAddressFormStep();
      await expect(page.locator(addAddressLocators.cityError)).toHaveText(
        addressMessages.cityRequired,
      );
    },
  );

  test(
    'State field is required',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await openAddAddressFormStep();
      await fillAddressFormStep({
        ...validAddressForm,
        street: STREET,
        state: '',
      });
      await submitAddressFormStep();
      await expect(page.locator(addAddressLocators.stateError)).toHaveText(
        addressMessages.stateRequired,
      );
    },
  );

  test(
    'Zip Code field is required',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await openAddAddressFormStep();
      await fillAddressFormStep({
        ...validAddressForm,
        street: STREET,
        zipCode: '',
      });
      await submitAddressFormStep();
      await expect(page.locator(addAddressLocators.zipCodeError)).toHaveText(
        addressMessages.zipCodeRequired,
      );
    },
  );

  test(
    'Address cannot be created with invalid data',
    { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
    async ({ page }) => {
      await openAddAddressFormStep();
      await fillAddressFormStep({
        ...validAddressForm,
        street: STREET,
        zipCode: 'qwerty',
      });
      await submitAddressFormStep();
      await expect(page.locator(addAddressLocators.zipCodeError)).toHaveText(
        addressMessages.zipCodeIncorrect,
      );
    },
  );

  test(
    'Cancel button cancels address creation',
    { tag: ['@ui', '@desktop', '@mobile', '@regression', '@smoke'] },
    async ({ page }) => {
      await openAddAddressFormStep();
      await fillAddressFormStep({ ...validAddressForm, street: STREET });
      await page.locator(addAddressLocators.cancelButton).click();
      await expect(page.locator(homeLocators.pageHeading)).toBeVisible();
    },
  );

  test.describe('Street Address. Boundary Value Analysis', () => {
    test(
      'Minimum allowed length of 5 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`.slice(-5); // unique, exactly 5 characters
        createdStreets.push(street);

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street });
        await submitAddressFormStep();
        await expect(
          page.getByTestId(homeLocators.streetCellTestId).getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      'Shorter than the minimum of 5 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street: '12 S' });
        await submitAddressFormStep();
        await expect(page.locator(addAddressLocators.streetError)).toHaveText(
          addressMessages.streetTooShort,
        );
      },
    );

    test(
      'Maximum allowed length of 30 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `Test St ${Date.now()}`.padEnd(30, 'x');
        createdStreets.push(street);
        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street });
        await submitAddressFormStep();
        await expect(
          page.getByTestId(homeLocators.streetCellTestId).getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      'Longer than the maximum of 30 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        await openAddAddressFormStep();
        await fillAddressFormStep({ street: '1234567890123456789012345678901' });
        await expect(page.locator(addAddressLocators.streetInput)).toHaveValue(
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

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street, city: 'Wro' });
        await submitAddressFormStep();
        await expect(
          page.getByTestId(homeLocators.streetCellTestId).getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      'Shorter than the minimum of 3 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, city: 'W' });
        await submitAddressFormStep();
        await expect(page.locator(addAddressLocators.cityError)).toHaveText(
          addressMessages.cityTooShort,
        );
      },
    );

    test(
      'Maximum allowed length of 15 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street, city: 'Wroclaw Cityyyy' });
        await submitAddressFormStep();
        await expect(
          page.getByTestId(homeLocators.streetCellTestId).getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      'Longer than the maximum of 15 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        await openAddAddressFormStep();
        await fillAddressFormStep({ city: 'Wroclaw Cityyyyy' });
        await expect(page.locator(addAddressLocators.cityInput)).toHaveValue('Wroclaw Cityyyy');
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

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street });
        await submitAddressFormStep();
        await expect(
          page.getByTestId(homeLocators.streetCellTestId).getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      'Shorter than the minimum of 2 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street, state: 'N' });
        await submitAddressFormStep();
        await expect(page.locator(addAddressLocators.stateError)).toHaveText(
          addressMessages.stateTooShort,
        );
      },
    );

    test(
      'Maximum allowed length of 15 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street, state: 'North Carolina1' });
        await submitAddressFormStep();
        await expect(
          page.getByTestId(homeLocators.streetCellTestId).getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      'Longer than the maximum of 15 characters',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street, state: 'North Carolina12' });
        await expect(page.locator(addAddressLocators.stateInput)).toHaveValue('North Carolina1');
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

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street, zipCode: '11211' });
        await submitAddressFormStep();
        await expect(
          page.getByTestId(homeLocators.streetCellTestId).getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      '5-digit format: 4 digits',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street, zipCode: '1121' });
        await submitAddressFormStep();
        await expect(page.locator(addAddressLocators.zipCodeError)).toHaveText(
          addressMessages.zipCodeIncorrect,
        );
      },
    );

    test(
      '5-digit format: 6 digits',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street, zipCode: '112111' });
        await submitAddressFormStep();
        await expect(page.locator(addAddressLocators.zipCodeError)).toHaveText(
          addressMessages.zipCodeIncorrect,
        );
      },
    );

    test(
      '9-digit format: exactly 9 digits',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street, zipCode: '112110000' });
        await submitAddressFormStep();
        await expect(
          page.getByTestId(homeLocators.streetCellTestId).getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      '9-digit format: 8 digits',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street, zipCode: '11211000' });
        await submitAddressFormStep();
        await expect(page.locator(addAddressLocators.zipCodeError)).toHaveText(
          addressMessages.zipCodeIncorrect,
        );
      },
    );

    test(
      '9-digit format: 10 digits',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street, zipCode: '1121100001' });
        await submitAddressFormStep();
        await expect(page.locator(addAddressLocators.zipCodeError)).toHaveText(
          addressMessages.zipCodeIncorrect,
        );
      },
    );

    test(
      '5-4 format: 5 digits, dash, 4 digits',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street, zipCode: '11211-0000' });
        await submitAddressFormStep();
        await expect(
          page.getByTestId(homeLocators.streetCellTestId).getByText(street, { exact: true }),
        ).toBeVisible();
      },
    );

    test(
      '5-4 format: 3 digits after dash',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street, zipCode: '11211-000' });
        await submitAddressFormStep();
        await expect(page.locator(addAddressLocators.zipCodeError)).toHaveText(
          addressMessages.zipCodeIncorrect,
        );
      },
    );

    test(
      '5-4 format: 5 digits after dash',
      { tag: ['@ui', '@desktop', '@mobile', '@regression'] },
      async ({ page }) => {
        const street = `${Date.now()}`;
        createdStreets.push(street);

        await openAddAddressFormStep();
        await fillAddressFormStep({ ...validAddressForm, street, zipCode: '11211-00001' });
        await submitAddressFormStep();
        await expect(page.locator(addAddressLocators.zipCodeError)).toHaveText(
          addressMessages.zipCodeIncorrect,
        );
      },
    );
  });
});
