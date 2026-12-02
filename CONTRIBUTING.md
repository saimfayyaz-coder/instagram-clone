# Contributing

How we work on this app as a team. Read this once before your first PR.

## Setup

1. Install Node 24 (it comes with npm 11, which the lock file needs), JDK 17 and Android Studio (Android SDK + an emulator), following the [React Native environment guide](https://reactnative.dev/docs/set-up-your-environment).
2. Clone the repo and install packages:
   ```sh
   npm ci
   ```
3. Copy `.env.example` to `.env.development`, `.env.staging` and `.env.production`. Ask the maintainer for the real values. These files are git-ignored; never commit them.
4. Run the app:
   ```sh
   npm start             # Metro, keep it running
   npm run android:dev   # dev flavor, installs "Instagram Dev"
   ```

Code conventions (architecture, UI kit, i18n, styling) are in [CLAUDE.md](CLAUDE.md) and [src/shared/ui/README.md](src/shared/ui/README.md).

## Daily flow

1. Start from the latest `main`:
   ```sh
   git checkout main
   git pull
   git checkout -b feat/short-name
   ```
2. Make your change and test it on the dev flavor.
3. Run the checks before you push. CI runs the same ones and blocks the merge if any fail:
   ```sh
   npm run typecheck
   npm run lint
   npm test
   ```
4. Push your branch and open a pull request into `main`.
5. Get one approval, resolve all review comments, then merge.

Nobody pushes to `main` directly. It is protected and only accepts merged pull requests.

## Branches

`feat/`, `fix/`, `ref/`, `chore/` or `test/` followed by a kebab-case name, for example `feat/story-viewer` or `fix/login-error-toast`.

## Commits

One line, conventional format, present tense:

```
type(scope): what changed
```

Types: `feat`, `fix`, `refactor`, `chore`, `docs`, `test`, `style`. Examples:

```
feat(profile): add links manager screen
fix(auth): translate header back button label
```

Every commit must pass `npm run typecheck`.

## Pull requests

- Keep a PR to 2–3 commits and about 25–30 files. Split bigger work into stacked branches.
- Description: a 1–2 sentence summary, then a `### Changes` list:
  ```markdown
  Adds the story viewer with swipe navigation between users.

  ### Changes
  - Added StoryViewerPage and its route
  - Added progress bar and swipe gestures to the story widget
  - Added translation keys in all four locales
  ```
- If the UI changed, add a screenshot or a short screen recording.

## Native changes

A change is native if it touches `android/` or `ios/`, adds or upgrades a package with native code, upgrades React Native, or changes `.env` values.

Native changes need a new app build, so the PR must also bump `versionCode` and `versionName` in `android/app/build.gradle`. Say in the PR description that it is a native change.

## Releases

The maintainer handles releases to the staging and production apps. Don't share or ask for release keys or deploy credentials.
