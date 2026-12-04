// Логин и пароль обычного пользователя. Значения берутся из .env (локально) или GitHub Secrets (CI).
export const USER = {
  username: process.env.USER_NAME ?? '',
  password: process.env.USER_PASSWORD ?? '',
};
