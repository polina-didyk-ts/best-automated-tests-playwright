// Локаторы страницы логина
export const loginLocators = {
  // XPath: у обоих полей одинаковый data-testid="input", ищем по id
  usernameInput: "//input[@id='Username']",
  passwordInput: "//input[@id='Password']",
  // XPath: у кнопки нет data-testid
  signInButton: "//button[@type='submit' and normalize-space()='Sign in']",
  formErrorTestId: 'form-error-msg',
};
