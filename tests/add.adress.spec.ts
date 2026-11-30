import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login';
import { deleteAddressesByStreet } from '../api/addressApi';

let createdStreets: string[] = [];

test.beforeEach(async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();
  await loginPage.login('user', '123');
});

test.afterEach(async ({ request }) => {
  await deleteAddressesByStreet(request, createdStreets);
  createdStreets = [];
});

test('Add Address page opens successfully', async ({ page }) => {
  await page.getByTestId('addAddress-button').first().click();
  await expect(page.getByRole('heading', { name: 'Add Address' })).toBeVisible();
});

test('Address can be created with valid data', async ({ page }) => {
  const street = `Test St ${Date.now()}`;
  createdStreets.push(street);

  await page.getByTestId('addAddress-button').first().click();
  await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
  await page.getByRole('textbox', { name: 'City' }).fill('New York');
  await page.getByRole('textbox', { name: 'State' }).fill('NY');
  await page.getByRole('textbox', { name: 'Zip Code' }).fill('10392');
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByTestId('table-Addresses').getByText(street)).toBeVisible();
});

test('Street Address field is required', async ({ page }) => {
  await page.getByTestId('addAddress-button').first().click();
  await page.getByRole('textbox', { name: 'City' }).fill('New York');
  await page.getByRole('textbox', { name: 'State' }).fill('NY');
  await page.getByRole('textbox', { name: 'Zip Code' }).fill('10392');
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByText('Street Address is required')).toBeVisible();
});

test('City field is required', async ({ page }) => {
  await page.getByTestId('addAddress-button').first().click();
  await page.getByRole('textbox', { name: 'Street Address' }).fill('123 Main Street');
  await page.getByRole('textbox', { name: 'State' }).fill('NY');
  await page.getByRole('textbox', { name: 'Zip Code' }).fill('10392');
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByText('City is required')).toBeVisible();
});

test('State field is required', async ({ page }) => {
  await page.getByTestId('addAddress-button').first().click();
  await page.getByRole('textbox', { name: 'Street Address' }).fill('123 Main Street');
  await page.getByRole('textbox', { name: 'City' }).fill('New York');
  await page.getByRole('textbox', { name: 'Zip Code' }).fill('10392');
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByText('State is required')).toBeVisible();
});

test('Zip Code field is required', async ({ page }) => {
  await page.getByTestId('addAddress-button').first().click();
  await page.getByRole('textbox', { name: 'Street Address' }).fill('123 Main Street');
  await page.getByRole('textbox', { name: 'City' }).fill('New York');
  await page.getByRole('textbox', { name: 'State' }).fill('NY');
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByText('Zip Code is required')).toBeVisible();
});

test('Address cannot be created with invalid data', async ({ page }) => {
  await page.getByTestId('addAddress-button').first().click();
  await page.getByRole('textbox', { name: 'Street Address' }).fill('123 Main Street');
  await page.getByRole('textbox', { name: 'City' }).fill('New York');
  await page.getByRole('textbox', { name: 'State' }).fill('NY');
  await page.getByRole('textbox', { name: 'Zip Code' }).fill('qwerty');
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByText('Zip Code is incorrect')).toBeVisible();
});

test('Cancel button cancels address creation', async ({ page }) => {
  await page.getByTestId('addAddress-button').first().click();
  await page.getByRole('textbox', { name: 'Street Address' }).fill('123 Main Street');
  await page.getByRole('textbox', { name: 'City' }).fill('New York');
  await page.getByRole('textbox', { name: 'State' }).fill('NY');
  await page.getByRole('textbox', { name: 'Zip Code' }).fill('10392');
  await page.getByRole('link', { name: 'Cancel' }).click();
  await expect(page.getByText('Users and Addresses')).toBeVisible();
});

test.describe('Street Address. Boundary Value Analysis', () => {
  test('Minimum allowed length of 5 characters', async ({ page }) => {
    const street = `${Date.now()}`.slice(-5); // unique, exactly 5 characters
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('10392');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(
      page.getByTestId('table-Addresses').getByText(street, { exact: true }),
    ).toBeVisible();
  });

  test('Shorter than the minimum of 5 characters', async ({ page }) => {
    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill('12 S');
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('10392');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.getByText('Street Address is too short')).toBeVisible();
  });

  test('Maximum allowed length of 30 characters', async ({ page }) => {
    const street = `Test St ${Date.now()}`.padEnd(30, 'x');
    createdStreets.push(street);
    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('10392');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(
      page.getByTestId('table-Addresses').getByText(street, { exact: true }),
    ).toBeVisible();
  });

  test('Longer than the maximum of 30 characters', async ({ page }) => {
    await page.getByTestId('addAddress-button').first().click();
    await page
      .getByRole('textbox', { name: 'Street Address' })
      .fill('1234567890123456789012345678901');
    await expect(page.getByRole('textbox', { name: 'Street Address' })).toHaveValue(
      '123456789012345678901234567890',
    );
  });
});

test.describe('City. Boundary Value Analysis', () => {
  test('Minimum allowed length of 3 characters', async ({ page }) => {
    const street = `${Date.now()}`;
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('Wro');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('10392');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(
      page.getByTestId('table-Addresses').getByText(street, { exact: true }),
    ).toBeVisible();
  });

  test('Shorter than the minimum of 3 characters', async ({ page }) => {
    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'City' }).fill('W');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('10392');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.getByText('City is too short')).toBeVisible();
  });

  test('Maximum allowed length of 15 characters', async ({ page }) => {
    const street = `${Date.now()}`;
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('Wroclaw Cityyyy');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('10392');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(
      page.getByTestId('table-Addresses').getByText(street, { exact: true }),
    ).toBeVisible();
  });

  test('Longer than the maximum of 15 characters', async ({ page }) => {
    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'City' }).fill('Wroclaw Cityyyyy');
    await expect(page.getByRole('textbox', { name: 'City' })).toHaveValue('Wroclaw Cityyyy');
  });
});

test.describe('State. Boundary Value Analysis', () => {
  test('Minimum allowed length of 2 characters', async ({ page }) => {
    const street = `${Date.now()}`;
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('10392');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(
      page.getByTestId('table-Addresses').getByText(street, { exact: true }),
    ).toBeVisible();
  });

  test('Shorter than the minimum of 2 characters', async ({ page }) => {
    const street = `${Date.now()}`;
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('N');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('10392');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.getByText('State is too short')).toBeVisible();
  });

  test('Maximum allowed length of 15 characters', async ({ page }) => {
    const street = `${Date.now()}`;
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('North Carolina1');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('10392');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(
      page.getByTestId('table-Addresses').getByText(street, { exact: true }),
    ).toBeVisible();
  });

  test('Longer than the maximum of 15 characters', async ({ page }) => {
    const street = `${Date.now()}`;
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('North Carolina12');
    await expect(page.getByRole('textbox', { name: 'State' })).toHaveValue('North Carolina1');
  });
});

test.describe('Zip Code. Boundary Value Analysis', () => {
  test('5-digit format: exactly 5 digits', async ({ page }) => {
    const street = `${Date.now()}`;
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('11211');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(
      page.getByTestId('table-Addresses').getByText(street, { exact: true }),
    ).toBeVisible();
  });

  test('5-digit format: 4 digits', async ({ page }) => {
    const street = `${Date.now()}`;
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('1121');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.getByText('Zip Code is incorrect')).toBeVisible();
  });

  test('5-digit format: 6 digits', async ({ page }) => {
    const street = `${Date.now()}`;
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('112111');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.getByText('Zip Code is incorrect')).toBeVisible();
  });

  test('9-digit format: exactly 9 digits', async ({ page }) => {
    const street = `${Date.now()}`;
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('112110000');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(
      page.getByTestId('table-Addresses').getByText(street, { exact: true }),
    ).toBeVisible();
  });

  test('9-digit format: 8 digits', async ({ page }) => {
    const street = `${Date.now()}`;
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('11211000');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.getByText('Zip Code is incorrect')).toBeVisible();
  });

  test('9-digit format: 10 digits', async ({ page }) => {
    const street = `${Date.now()}`;
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('1121100001');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.getByText('Zip Code is incorrect')).toBeVisible();
  });

  test('5-4 format: 5 digits, dash, 4 digits', async ({ page }) => {
    const street = `${Date.now()}`;
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('11211-0000');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(
      page.getByTestId('table-Addresses').getByText(street, { exact: true }),
    ).toBeVisible();
  });

  test('5-4 format: 3 digits after dash', async ({ page }) => {
    const street = `${Date.now()}`;
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('11211-000');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.getByText('Zip Code is incorrect')).toBeVisible();
  });

  test('5-4 format: 5 digits after dash', async ({ page }) => {
    const street = `${Date.now()}`;
    createdStreets.push(street);

    await page.getByTestId('addAddress-button').first().click();
    await page.getByRole('textbox', { name: 'Street Address' }).fill(street);
    await page.getByRole('textbox', { name: 'City' }).fill('New York');
    await page.getByRole('textbox', { name: 'State' }).fill('NY');
    await page.getByRole('textbox', { name: 'Zip Code' }).fill('11211-00001');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.getByText('Zip Code is incorrect')).toBeVisible();
  });
});
