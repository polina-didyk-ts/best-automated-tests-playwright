export const addAddressLocators = {
  pageHeading: "//h3[normalize-space()='Add Address']",
  streetInput: "//input[@id='Address_StreetAddress']",
  cityInput: "//input[@id='Address_City']",
  stateInput: "//input[@id='Address_State']",
  zipCodeInput: "//input[@id='Address_ZipCode']",
  createButton: "//button[@type='submit' and normalize-space()='Create']",
  cancelButton: "//a[normalize-space()='Cancel']",
  streetError: "//span[@data-valmsg-for='Address.StreetAddress']",
  cityError: "//span[@data-valmsg-for='Address.City']",
  stateError: "//span[@data-valmsg-for='Address.State']",
  zipCodeError: "//span[@data-valmsg-for='Address.ZipCode']",
};
