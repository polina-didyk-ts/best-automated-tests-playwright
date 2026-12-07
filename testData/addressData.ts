import { AddressData } from '../dto/address.dto';
import { AddressFormData } from '../dto/addressForm.dto';

export const validAddress: AddressData = {
  streetAddress: `Api St ${Date.now()}`,
  city: 'New York',
  state: 'NY',
  zipCode: '10392',
};

export const validAddressForm: AddressFormData = {
  city: 'New York',
  state: 'NY',
  zipCode: '10392',
};

export const validStreet = '123 Main Street';
