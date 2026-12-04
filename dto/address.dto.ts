// Тело запроса POST /api/Address. «?» — поле необязательное (для негативных тестов без поля).
export interface AddressData {
  streetAddress?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

// Адрес, который возвращает API.
export interface Address {
  id: string; // внутренний номер записи, по нему удаляется адрес
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  created: string; // дата создания
}
