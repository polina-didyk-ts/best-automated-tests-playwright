import { test, expect } from '@playwright/test';
import {
  getUserToken,
  getAdminToken,
  createAddress,
  deleteAddress,
} from '../../apiHelpers/addressApi';
import { validAddress } from '../../testData/addressData';
import { httpStatusCode } from '../../utils/httpstatuscode.utils';

let userToken: string;
let createdIds: string[] = [];

test.beforeEach(async ({ request }) => {
  userToken = await getUserToken(request);
});

// Удаляем всё, что создал тест. Удалять может только админ.
test.afterEach(async ({ request }) => {
  if (createdIds.length === 0) return;
  const adminToken = await getAdminToken(request);
  for (const id of createdIds) {
    await deleteAddress(request, adminToken, id);
  }
  createdIds = [];
});

test.describe('Address API', () => {
  //Проверяем, что сервер ответил 200, вернул те же улицу,
  // город, штат и zip, которые мы отправили, и выдал записи id.
  test(
    'POST /api/Address creates an address',
    { tag: ['@api', '@regression', '@smoke'] },
    async ({ request }) => {
      const data = validAddress;
      const response = await createAddress(request, userToken, data);

      expect(response.status()).toBe(httpStatusCode.Ok);
      const created = await response.json();
      createdIds.push(created.id);
      expect(created).toMatchObject(data);
      expect(created.id).toEqual(expect.any(String));
    },
  );

  //Создаём адрес и запрашиваем список всех адресов.
  // Проверяем, что ответ 200 и наш адрес есть в списке.
  test(
    'GET /api/Address returns the created address in the list',
    { tag: ['@api', '@regression', '@smoke'] },
    async ({ request }) => {
      const data = validAddress;
      const created = await (await createAddress(request, userToken, data)).json();
      createdIds.push(created.id);

      const response = await request.get('/api/Address', {
        headers: { Authorization: `Bearer ${userToken}` },
      });

      expect(response.status()).toBe(httpStatusCode.Ok);
      expect(await response.json()).toContainEqual(
        expect.objectContaining({ id: created.id, ...data }),
      );
    },
  );

  //Создаём адрес и запрашиваем его по id.
  // Проверяем, что ответ 200 и вернулся именно наш адрес с правильными полями.
  test(
    'GET /api/Address/{id} returns the address',
    { tag: ['@api', '@regression'] },
    async ({ request }) => {
      const data = validAddress;
      const created = await (await createAddress(request, userToken, data)).json();
      createdIds.push(created.id);

      const response = await request.get(`/api/Address/${created.id}`, {
        headers: { Authorization: `Bearer ${userToken}` },
      });

      expect(response.status()).toBe(httpStatusCode.Ok);
      expect(await response.json()).toMatchObject({ id: created.id, ...data });
    },
  );

  //Создаём адрес, логинимся админом и удаляем адрес по id.
  // Проверяем, что ответ 200. Потом запрашиваем этот адрес по id и проверяем, что ответ 404: адреса больше нет.
  test(
    'DELETE /api/Address/{id} by admin removes the address',
    { tag: ['@api', '@regression'] },
    async ({ request }) => {
      const created = await (await createAddress(request, userToken, validAddress)).json();
      createdIds.push(created.id);
      const adminToken = await getAdminToken(request);

      const response = await request.delete(`/api/Address/${created.id}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });

      expect(response.status()).toBe(httpStatusCode.Ok);
      const getResponse = await request.get(`/api/Address/${created.id}`, {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      expect(getResponse.status()).toBe(httpStatusCode.NotFound);
    },
  );

  //Создаём адрес и пытаемся удалить его под обычным пользователем user.
  // Проверяем, что ответ 403: удалять может только админ.
  test(
    'DELETE /api/Address/{id} by user is forbidden',
    { tag: ['@api', '@regression'] },
    async ({ request }) => {
      const created = await (await createAddress(request, userToken, validAddress)).json();
      createdIds.push(created.id);

      const response = await request.delete(`/api/Address/${created.id}`, {
        headers: { Authorization: `Bearer ${userToken}` },
      });

      expect(response.status()).toBe(httpStatusCode.Forbidden);
    },
  );

  //Пытаемся создать адрес без токена, то есть как незалогиненный пользователь.
  // Проверяем, что ответ 401.
  test(
    'POST /api/Address without token returns 401',
    { tag: ['@api', '@regression'] },
    async ({ request }) => {
      const response = await request.post('/api/Address', { data: validAddress });

      expect(response.status()).toBe(httpStatusCode.Unauthorized);
    },
  );

  //Пытаемся создать адрес с zip qwerty.
  // Проверяем, что ответ 400 и в ошибках есть «Zip Code is incorrect».
  test(
    'POST /api/Address with invalid zip returns 400',
    { tag: ['@api', '@regression'] },
    async ({ request }) => {
      const response = await createAddress(request, userToken, {
        ...validAddress,
        zipCode: 'qwerty',
      });

      expect(response.status()).toBe(httpStatusCode.BadRequest);
      expect((await response.json()).errors.ZipCode).toContain('Zip Code is incorrect');
    },
  );

  //Пытаемся создать адрес без улицы. Проверяем, что ответ 400 и в ошибках
  // есть «Street Address is required».
  test(
    'POST /api/Address without street returns 400',
    { tag: ['@api', '@regression'] },
    async ({ request }) => {
      const response = await createAddress(request, userToken, {
        ...validAddress,
        streetAddress: undefined,
      });

      expect(response.status()).toBe(httpStatusCode.BadRequest);
      expect((await response.json()).errors.StreetAddress).toContain('Street Address is required');
    },
  );
});
