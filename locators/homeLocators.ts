export const homeLocators = {
  // XPath: data-testid="addAddress-button" есть и у пункта меню, и у кнопки над таблицей — берём кнопку <a>
  addAddressButton: "//a[@data-testid='addAddress-button']",
  streetCellTestId: 'td-StreetAddress',
  pageHeading: "//h1[normalize-space()='Users and Addresses']",
};
