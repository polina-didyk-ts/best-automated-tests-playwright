import { AddressData } from '../dto/address.dto';
import { AddressFormData } from '../dto/addressForm.dto';

// Валидный адрес для API-тестов.
// Объект создаётся один раз при загрузке файла:
// API-тесты удаляют и проверяют записи по id,
// поэтому одинаковая улица в разных тестах им не мешает.
export const validAddress: AddressData = {
  streetAddress: `Api St ${Date.now()}`,
  city: 'New York',
  state: 'NY',
  zipCode: '10392',
};

// Валидные город, штат и zip для UI-тестов.
// Улицы здесь нет: каждый UI-тест задаёт свою уникальную улицу,
// потому что очистка после UI-тестов ищет записи по названию улицы.
export const validAddressForm: AddressFormData = {
  city: 'New York',
  state: 'NY',
  zipCode: '10392',
};

// Валидная улица для негативных UI-тестов, которые не создают адрес (форма не отправляется успешно)
export const STREET = '123 Main Street';
