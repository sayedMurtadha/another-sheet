# Another Sheet

This is a hobby project that helps you log your time locally.
This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Monthly work balance

The Monthly tab compares logged time with the required time for each month.
Only dates with a timesheet entry count as working days; weekends and public
holidays are not added automatically. In Settings, daily hours default to 8
hours normally and 6 hours during Ramadan. Add the start and end dates for each
Ramadan period once; ranges can be edited or removed later. All settings and
timesheets are stored locally on the device.

Entries with approximate times can be marked as estimated in the entry editor;
the marker appears in Timesheet History and is preserved in JSON backups.
When an import overlaps existing or other imported entries, choose to skip the
conflicts (recommended), keep both, or cancel. The
`historical-timesheets-2025-2026.json` file contains the manually recorded
history with its date and duration assumptions documented in the file. Regenerate
it with `node scripts/generate-historical-timesheets.mjs` after correcting the
source notes.

On Android, clocking in starts an ongoing notification with the session timer
and daily-hours progress. Android may ask for notification permission the first
time; the notification is dismissed when you clock out.

## Android releases

Pushing a version tag such as `v0.1.0` builds a signed Android APK and attaches
it to the corresponding GitHub Release. Before the first release, add these
repository Actions secrets under **Settings → Secrets and variables → Actions**:

- `ANDROID_KEYSTORE_BASE64`: base64-encoded release keystore
- `ANDROID_KEYSTORE_PASSWORD`: keystore password
- `ANDROID_KEY_ALIAS`: signing key alias
- `ANDROID_KEY_PASSWORD`: signing key password

Create a keystore with `keytool -genkeypair -v -keystore another-sheet-release.jks -alias another-sheet -keyalg RSA -keysize 2048 -validity 10000`.
In PowerShell, encode it for the `ANDROID_KEYSTORE_BASE64` secret with
`[Convert]::ToBase64String([IO.File]::ReadAllBytes("another-sheet-release.jks"))`.
Keep the keystore and its passwords backed up securely.

Use a dedicated, backed-up release keystore; never commit it or use the
development debug key for public releases. Keep using the same keystore for
future releases so existing installations can update without losing local data.
If you have already distributed builds signed with another key, use that key
instead; Android will not install an update signed with a different key.
Update the app version in `app.json` and `android/app/build.gradle` (including
increasing `versionCode`) before tagging. Then push the tag with
`git push origin v0.1.0`; download the APK from the published GitHub Release.

## Get started

Database example (expo-sqlite)
--------------------------------

This project includes a small example of using `expo-sqlite` with migrations and a simple timesheet table.

- DB helper: `app/db/index.ts` — opens the DB, runs migrations (using `PRAGMA user_version`) and exposes helpers: `openAndMigrate`, `addTimesheet`, `getTimesheets`, `clearTimesheets`.
- Example screen: `app/screens/TimesheetExample.tsx` — demonstrates adding a sample timesheet, listing entries, and clearing the table.

To try it in the app, import and mount the `TimesheetExample` component in your navigator or `app/index.tsx`.

Example quick commands (from project root):

```bash
# start Expo
npm start

# If you want to run in Android emulator
npm run android
```

Notes:
- Migrations live in `app/db/index.ts` as an array. Add a new migration object with a higher `version` and SQL statements to evolve schema safely.
- The helper uses `PRAGMA user_version` so SQLite remembers the current schema version.

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
