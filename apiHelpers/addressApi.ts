// APIRequestContext — объект Playwright для отправки HTTP-запросов без браузера (фикстура `request` в тестах).
import { APIRequestContext, expect } from '@playwright/test';

// Адрес сайта. Вынесен в константу, чтобы не повторять его в каждом запросе.
const BASE_URL = 'https://traineeautomation.azurewebsites.net';

const ADMIN = { username: process.env.ADMIN_NAME, password: process.env.ADMIN_PASSWORD }; // логин и пароль админа, чтобы получать токен для удаления адресов

// Описание адреса, который возвращает API.
// TypeScript по нему подсказывает названия полей и подчёркивает опечатки.
type Address = {
  id: string; // внутренний номер записи, по нему удаляется адрес
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  created: string; // дата создания
};

// Логинится через API под admin и возвращает токен («пропуск»).
// Токен потом прикладывается к каждому запросу, вместо того чтобы каждый раз отправлять логин и пароль.
export async function getAdminToken(request: APIRequestContext): Promise<string> {
  const response = await request.post(`${BASE_URL}/api/Auth/login`, { data: ADMIN });
  expect(response.ok(), 'Admin login via API failed').toBeTruthy();
  const body = await response.json();
  return body.accessToken;
}

// Находит id всех адресов, у которых улица точно совпадает с переданной.
export async function findAddressIds(
  request: APIRequestContext,
  token: string,
  street: string,
): Promise<string[]> {
  // Запрашиваем список всех адресов. Заголовок Authorization с токеном — без него API ответит 401.
  const response = await request.get(`${BASE_URL}/api/Address`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(response.ok(), 'Getting addresses via API failed').toBeTruthy();
  const addresses: Address[] = await response.json();
  // filter — оставляем только адреса с нашей улицей; map — берём у них только id.
  // Возвращаем массив, а не одно значение: на случай если запись создалась дважды.
  return addresses
    .filter((address) => address.streetAddress === street)
    .map((address) => address.id);
}

// Удаляет один адрес по его id.
export async function deleteAddress(
  request: APIRequestContext,
  token: string,
  id: string,
): Promise<void> {
  // DELETE-запрос с админским токеном.
  const response = await request.delete(`${BASE_URL}/api/Address/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  // Проверяем, что удаление прошло. 404 — запись уже удалена (например, тест удалил её сам), это не ошибка.
  expect(
    response.ok() || response.status() === 404,
    `Deleting address ${id} via API failed`,
  ).toBeTruthy();
}

// Удаляет все адреса с улицами из списка. Вызывается в test.afterEach для очистки после тестов.
// Объединяет три функции выше, чтобы тесту не нужно было знать про токены и id.
export async function deleteAddressesByStreet(
  request: APIRequestContext,
  streets: string[],
): Promise<void> {
  // Если тест ничего не создавал (список пуст) — выходим сразу и даже не логинимся.
  if (streets.length === 0) return;

  // Токен получаем один раз и используем для всех удалений.
  const token = await getAdminToken(request);
  // Для каждой улицы: находим id её записей и удаляем каждую.
  for (const street of streets) {
    const ids = await findAddressIds(request, token, street);
    for (const id of ids) {
      await deleteAddress(request, token, id);
    }
  }
}

// Данные для создания адреса. «?» — поле необязательное (для негативных тестов без поля).
export interface AddressData {
  streetAddress?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

// Логин через API под обычным пользователем user/123. Возвращает токен.
export async function getUserToken(request: APIRequestContext): Promise<string> {
  const response = await request.post(`${BASE_URL}/api/Auth/login`, {
    data: { username: 'user', password: '123' },
  });
  expect(response.ok(), 'User login via API failed').toBeTruthy();
  const body = await response.json();
  return body.accessToken;
}

// Создаёт адрес через API и возвращает ответ целиком: статус проверяет сам тест.
export async function createAddress(request: APIRequestContext, token: string, data: AddressData) {
  return request.post(`${BASE_URL}/api/Address`, {
    headers: { Authorization: `Bearer ${token}` },
    data,
  });
}
