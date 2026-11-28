# Another Sheet

Another Sheet is a local-first timesheet tracker. Clock in and out, review and
edit work sessions, and compare logged time with your daily and monthly work
requirements.

## Features

- Clock in and out with a live session timer and daily total.
- See progress toward today's work-hour target and the current month's balance.
- Browse history by date range; add, edit, or delete entries and mark approximate
  times as estimated.
- Review monthly balances across years. Configure normal-day and Ramadan work
  hours, and add Ramadan date ranges manually.
- Export and import timesheets as JSON backups. When imported sessions overlap,
  choose whether to skip them or keep both.
- Optionally show an ongoing work timer and daily progress in the Android
  notification panel while clocked in.

Only dates with a logged shift count as working days. Weekends and public
holidays are not excluded automatically.

## Data and backups

Timesheets and work-hour settings are stored in a local SQLite database on the
device. The app does not require an account or sync data to a service. Use
**Settings → Backup and restore** to export a JSON backup and restore it later.
Imports add entries to the existing data; keeping overlapping entries may
double-count time. Back up your data before moving to another device or
reinstalling the app.

## Development

Install dependencies and run the Android app:

```bash
npm install
npm run android
```

An Android development environment is required for `npm run android`. To start
the Expo development server separately, run `npm start`. Run `npm run lint` to
check the project.

## Android releases

The GitHub Actions workflow builds a signed Android APK and attaches it to a
GitHub Release when a version tag matching `v*` is pushed. APKs are available
from the [GitHub Releases page](https://github.com/sayedMurtadha/another-sheet/releases).

Before creating a release tag, keep the Expo version in `app.json` and Android
`versionName` in `android/app/build.gradle` aligned with the release version,
and increment Android `versionCode`.

Configure these repository Actions secrets for signing:

- `ANDROID_KEYSTORE_BASE64`: base64-encoded release keystore
- `ANDROID_KEYSTORE_PASSWORD`: keystore password
- `ANDROID_KEY_ALIAS`: signing key alias
- `ANDROID_KEY_PASSWORD`: signing key password

Keep the keystore and its passwords backed up securely; never commit them or
use the development debug key for a public release. Continue using the same
release key for future updates, since Android will not install an update signed
with a different key.
