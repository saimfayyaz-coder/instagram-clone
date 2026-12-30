# Mobilewright E2E Guide

Simple step-by-step guide of **how Mobilewright was set up** and **how to use it every day**.

---

## Part 1: How We Set It Up (From Scratch)

1. **Removed Detox**
   Deleted `.detoxrc.js`, `DetoxTest.java`, old Detox `e2e/` files, Gradle Detox hooks, and `detox` from `package.json`.
2. **Installed Mobilewright**
   ```sh
   npm install -D mobilewright @mobilewright/test
   ```
3. **Checked machine readiness**
   ```sh
   npx mobilewright doctor
   ```
4. **Added `mobilewright.config.ts`** (at repo root)
   * Reads `e2e/.env.e2e` and `.env.<APP_ENV>` (`development` | `staging` | `production`).
   * Picks `APPLICATION_ID` as `bundleId` and the matching release `.apk` for Android.
   * Sets `workers: 1` (since tests share one test user), `animations: 'off'`, `retries`, `forbidOnly`, and HTML + failure screenshot reports.
5. **Isolated TypeScript, ESLint & Jest**
   * Added `e2e/tsconfig.json` (`"types": ["node"]`) and excluded `e2e/` from root `tsconfig.json` so Node APIs (`fs`, `path`) work in E2E without affecting app `src/`.
   * Updated `package.json` `typecheck` to check both, added `e2e:*` scripts, added ESLint rule override for fixture `use()` in `.eslintrc.js`, and ignored `/e2e/` in `jest.config.js`.
6. **Created POMs, Fixtures & Flows inside `e2e/`**
   * `e2e/support/`: `env.ts` (loads `.env`), `fixtures.ts` (`startLoggedOut`, `startLoggedIn`, POMs), `testData.ts`.
   * `e2e/screens/`: Page Objects (`LoginScreen`, `ForgotPasswordScreen`, `TabBar`, `FeedScreen`, `ProfileScreen`, `SettingsScreen`).
   * `e2e/flows/`: Test specs (`smoke.spec.ts`, `login.spec.ts`, `logout.spec.ts`, `feed.spec.ts`, `navigation.spec.ts`).
7. **Added local credentials (`e2e/.env.e2e`, gitignored)**
   ```env
   APP_ENV=development
   E2E_TEST_USERNAME=your_test_user
   E2E_TEST_PASSWORD=your_test_password
   ```

---

## Part 2: How to Run Existing Tests (New Machine / Daily Check)

1. **Install packages & check doctor (once per machine):**
   ```sh
   npm install
   npm run e2e:doctor
   ```
2. **Make sure `e2e/.env.e2e` and `.env.development` exist** (with your machine’s LAN IP in `.env.development` if testing against a local server).
3. **Build the release APK for the emulator (`x86_64`):**
   ```sh
   npm run build:android:dev -- -PreactNativeArchitectures=x86_64
   ```
   *(On an Apple Silicon Mac or real Android device, plain `npm run build:android:dev` works.)*
4. **Boot `Pixel_7` emulator and verify Mobilewright sees it:**
   ```sh
   npm run e2e:devices
   ```
5. **Run the tests:**
   ```sh
   npm run e2e:test                                      # all Android tests
   npm run e2e:smoke                                     # @smoke tests only
   npx mobilewright test --project=android e2e/flows/login.spec.ts   # one file
   npm run e2e:report                                    # open HTML report + failure video
   ```
   * For **Staging / Prod**:
     ```powershell
     $env:APP_ENV="staging"; npm run e2e:test
     $env:APP_ENV="production"; npm run e2e:smoke
     ```
   * For **iOS Simulator (Mac only)**: run `npm run ios` once to install the app, then `npm run e2e:test:ios`.

---

## Part 3: Flow While Developing & Writing a New Test

1. **Develop your screen on debug build + Metro** as usual (`npm start` + `npm run android:dev`), adding `testID`s in `src/shared/constants/testIds.ts`.
2. **Record locators with Codegen** while that screen is open on your emulator:
   ```sh
   npm run e2e:codegen
   ```
   Click elements in the browser window to copy generated `getByTestId` / `getByRole` / `.tap()` / `.fill()` lines (it attaches to your open debug build without reinstalling anything).
3. **Add a screen POM** in `e2e/screens/` and register it in `e2e/support/fixtures.ts`.
4. **Write the test** in `e2e/flows/<name>.spec.ts` using `startLoggedIn` or `startLoggedOut` (and clean up/undo any created/liked data so the shared test account stays clean).
5. **Rebuild the dev release APK and verify everything before committing:**
   ```sh
   npm run build:android:dev -- -PreactNativeArchitectures=x86_64
   npm run e2e:test
   npm run typecheck
   npm run lint
   npm test -- --ci
   ```

---

