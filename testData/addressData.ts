import { AddressData } from '../apiHelpers/addressApi';
import { AddressFormData } from '../pages/addAddressPage';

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
