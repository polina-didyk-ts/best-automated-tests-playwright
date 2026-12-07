# Playwright UI and API tests for Trainees website

## Application under test

- Site: https://trainee-webapp-typescript.vercel.app (Swagger: `/swagger`)
- Login: `/Login?returnUrl=%2F`; credentials come from `.env` (see "Credentials")
- After login the home page shows the heading "Users and Addresses"
- Pages: Home `/`, Add User `/Forms/User/AddUser`, Add Address `/Forms/Address/AddAddress`
- Scope of this project: the Add Address form (UI + API) and the login page. Not Add User
- API: `POST /api/Auth/login` → `accessToken` (JWT, send as `Authorization: Bearer <token>`); `GET/POST /api/Address`, `GET/DELETE /api/Address/{id}`. Only admin can delete (user gets 403)
- Form rules: Street 5–30, City 3–15, State 2–15 characters; Zip matches `12345`, `123456789` or `12345-6789`

## Structure

Layers: `tests` → `steps` → `locators`. Tests say what is checked, steps say what the user does, locators say where the element is.

- `tests/*.spec.ts` — UI tests; `tests/api/*.spec.ts` — API tests
- `steps/*.ts` — user actions (`loginStep()`, `openAddAddressFormStep()`, `fillAddressFormStep()`, `submitAddressFormStep()`). Plain `export async function`, no classes, no arrow functions in constants, no `pages/` layer. Names end with `Step`. `page` is an optional **last** parameter with default `getPage()`
- `locators/*.ts` — one object per page (`loginLocators`, `homeLocators`, `addAddressLocators`). Every locator string lives here; steps and tests use `page.locator(addAddressLocators.cityInput)`, never a string
- `dto/*.ts` — interfaces only (`AddressFormData`, `AddressData`, `Address`). One interface per file, or 2–3 closely related ones in one file. Use `interface`, not `type`
- `testData/*.ts` — test data objects: `validAddress`, `validAddressForm`, `validStreet`, `USER`, `INVALID_USER`, `addressMessages`, `loginMessages`
- `apiHelpers/addressApi.ts` — API helpers: `getUserToken()`, `getAdminToken()`, `createAddress()`, `deleteAddress()`, `deleteAddressesByStreet()`
- `utils/pageContext.ts` — `setPage(page)` / `getPage()`: shared page for steps
- `utils/httpstatuscode.utils.ts` — enum `httpStatusCode`; never write bare status numbers
- `playwright.config.ts` — projects: chromium, firefox, webkit (run tests tagged `@desktop`), iPhone 14 (`@mobile`), api (`@api`, folder `tests/api`). `baseURL` is set here, so use relative paths (`page.goto('/Login')`, `request.get('/api/Address')`); if the site moves, change only `baseURL`
- `.github/workflows/playwright.yml` — all tests on push/PR to `main`; `nightly-smoke.yml` — `@smoke` every day at 02:00 UTC (schedule works only from `main`)

## Commands

- While developing, run in chromium only: `npx playwright test <file> --project=chromium`
- Before committing, run everything: `npx playwright test`
- API only: `npx playwright test --project=api`; mobile only: `npx playwright test --project="iPhone 14"`
- By tag: `npx playwright test --grep @smoke`; single test: `npx playwright test -g "test name"`
- After editing code, run `npm run lint` and `npm run format:check`. Fix with `npm run lint:fix` / `npm run format`
- When a test fails, read `test-results/<test-folder>/error-context.md`. Its "Page snapshot" shows the page at the moment of failure — compare it with the locators
- Don't pass `--reporter=...` when you need the reports: it replaces the config reporters (HTML + JSON)

## Writing tests

- In `test.beforeEach`: `setPage(page)`, then `await loginStep(USER.username, USER.password)`. Call steps without `page`: `await submitAddressFormStep()`. In `expect` use the `page` fixture: `expect(page.locator(...))`
- No hardcode: any value used more than once is a variable — locators in `locators/`, texts and data in `testData/`
- Locators (mentor's rule): `getByTestId` when the element has a unique `data-testid`; otherwise XPath based on stable attributes (`@id`, `@type`, `@data-valmsg-for`) or exact text (`normalize-space()='Create'`). Add a short comment why XPath (no test id / test id not unique). Check real attributes on the page, not from memory
- Validation messages: check the message under its field: `expect(page.locator(addAddressLocators.cityError)).toHaveText(addressMessages.cityRequired)`
- Tags: on **each test**, not on `describe`. Every test has `@ui` or `@api`, plus `@regression`; UI tests also have `@desktop` and `@mobile`; the main happy-path tests also have `@smoke`. Without the right tag a test is not run by any project
- Each test works on its own and in any order; if it needs a form, it opens the form itself
- Test names are in English and describe what is checked: `'City field is required'`
- For each form cover: successful submit, each required field, invalid data, boundary values, the Cancel button

## Test data and cleanup

- Tests use a shared real site: every create test adds a real record, one run creates one per project (4 UI projects)
- UI tests: push the street to `createdStreets` before Create; `test.afterEach` deletes those streets as admin via `deleteAddressesByStreet()`
- API tests: push `created.id` to `createdIds`; `test.afterEach` deletes by id as admin. `deleteAddress()` treats 404 as already deleted
- Streets in create tests must be unique: cleanup deletes by street name. `Date.now()` alone collides when parallel tests start in the same millisecond — add a random suffix
- Never delete records on the site that the tests did not create

## Credentials

- `.env` (gitignored, never commit or print it): `USER_NAME`, `USER_PASSWORD`, `ADMIN_NAME`, `ADMIN_PASSWORD`; loaded by `dotenv` in `playwright.config.ts`
- In code use `USER` from `testData/userData.ts` and admin login from `apiHelpers/addressApi.ts`
- CI reads the same four values from GitHub Secrets (repository secrets). If one is missing, login gets an empty string and every UI test times out — the CI run hangs until the 60-minute limit

## Ask before doing

- Creating or changing steps in `steps/`, locators structure, DTOs or the CI workflows: propose the code first and wait for approval
- Committing, pushing, opening PRs, deleting records on the site: only when asked

## Git

- Work in feature branches (`feature/...`, `fix/...`, `chore/...`), never in `main`
- PRs go to `main`; the mentor reviews them

## How to work with me

- I'm a QA trainee learning TypeScript and Playwright. Answer in Russian (messages to the mentor — in Ukrainian)
- One small change at a time, short answers
- Show code in chat before changing files; name what each thing is (class, function, file, folder)
