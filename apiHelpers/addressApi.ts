import { APIRequestContext, expect } from '@playwright/test';
import { httpStatusCode } from '../utils/httpstatuscode.utils';
import { USER } from '../testData/userData';
import { Address, AddressData } from '../dto/address.dto';

const ADMIN = { username: process.env.ADMIN_NAME, password: process.env.ADMIN_PASSWORD }; // логин и пароль админа, чтобы получать токен для удаления адресов

export async function getAdminToken(request: APIRequestContext): Promise<string> {
  const response = await request.post('/api/Auth/login', { data: ADMIN });
  expect(response.ok(), 'Admin login via API failed').toBeTruthy();
  const body = await response.json();
  return body.accessToken;
}

export async function findAddressIds(
  request: APIRequestContext,
  token: string,
  street: string,
): Promise<string[]> {
  const response = await request.get('/api/Address', {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(response.ok(), 'Getting addresses via API failed').toBeTruthy();
  const addresses: Address[] = await response.json();
  return addresses
    .filter((address) => address.streetAddress === street)
    .map((address) => address.id);
}

export async function deleteAddress(
  request: APIRequestContext,
  token: string,
  id: string,
): Promise<void> {
  const response = await request.delete(`/api/Address/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(
    response.ok() || response.status() === httpStatusCode.NotFound,
    `Deleting address ${id} via API failed`,
  ).toBeTruthy();
}

export async function deleteAddressesByStreet(
  request: APIRequestContext,
  streets: string[],
): Promise<void> {
  if (streets.length === 0) return;

  const token = await getAdminToken(request);
  for (const street of streets) {
    const ids = await findAddressIds(request, token, street);
    for (const id of ids) {
      await deleteAddress(request, token, id);
    }
  }
}

export async function getUserToken(request: APIRequestContext): Promise<string> {
  const response = await request.post('/api/Auth/login', {
    data: USER,
  });
  expect(response.ok(), 'User login via API failed').toBeTruthy();
  const body = await response.json();
  return body.accessToken;
}

export async function createAddress(request: APIRequestContext, token: string, data: AddressData) {
  return request.post('/api/Address', {
    headers: { Authorization: `Bearer ${token}` },
    data,
  });
}
