---
name: phone-deployment
description: "Build and deploy this Expo React Native app to a connected Android phone. Use for phone install, release APK updates, versionCode bumps, signing checks, or troubleshooting deployment while preserving local SQLite data."
argument-hint: "Optional: device serial or deployment constraint"
---

# Android Phone Deployment

Deploy the current workspace to an Android phone as an in-place release update. The app stores user timesheets in SQLite, so preserve its installed package and data throughout the procedure.

## Project Values

- Android package: `com.github.sayedmurtadha.anothersheet`
- Version code: `android/app/build.gradle`, inside `defaultConfig`
- Release task: `:app:assembleRelease`
- Release APK: `android/app/build/outputs/apk/release/app-release.apk`
- Launch activity: `com.github.sayedmurtadha.anothersheet/.MainActivity`
- Release signing currently uses `android/app/debug.keystore` with the debug key. This matches the phone builds made by this workspace, but is not an appropriate signing setup for public distribution.

## Procedure

1. **Check the working tree and device.** Inspect `git status` before touching files. Preserve staged, unstaged, and untracked user changes. Run `adb devices -l`; continue only when the intended phone is listed as `device`. If several devices are connected, target the intended serial with `adb -s <serial>` for every device command.

2. **Protect the user's data.** Do not uninstall the app, clear app storage, run `pm clear`, or use a clean install command. Prefer having the user export a JSON backup from Settings to a user-selected folder before deployment, especially when the data has no other backup. Do not claim that a deployment created a verified backup unless the backup file has been confirmed.

3. **Check package, version, and signing configuration.** Read the package ID and current `versionCode` from `android/app/build.gradle` and verify the installed package with:

   ```sh
   adb shell dumpsys package com.github.sayedmurtadha.anothersheet
   ```

   Confirm the local release `applicationId` matches the installed package. To produce an update, increment `versionCode` by one; do not lower it. Keep the existing `versionName` unless the task calls for a user-facing version change. Inspect `signingConfigs.release` in `android/app/build.gradle` before building. Never replace or regenerate a signing key. If the configured signer may differ from the installed app, pull the installed APK using `adb shell pm path <package>` and `adb pull <reported-apk-path>`, then compare its certificate with the candidate using `apksigner verify --print-certs`. Stop if package ID or signer does not match.

4. **Build a release APK.** From PowerShell at the repository root:

   ```powershell
   Push-Location android
   .\gradlew.bat :app:assembleRelease
   Pop-Location
   ```

   Wait for `BUILD SUCCESSFUL`. Release builds embed the JavaScript bundle and do not require Metro to remain available. If the build fails, fix or report the build issue; do not install a stale APK from an earlier build.

5. **Verify the candidate before installation.** Use the Android SDK build-tools `apksigner.bat verify --print-certs` on the release APK and `aapt.exe dump badging` to confirm its package ID and `versionCode`. Compare the SHA-256 signer fingerprint against the installed package's APK when possible. Confirm the candidate version code is greater than the installed one. Stop on any mismatch.

6. **Install in place.** Use replace-install only:

   ```sh
   adb install -r android/app/build/outputs/apk/release/app-release.apk
   ```

   `-r` updates the existing package and retains private app data. Do not use `adb uninstall`, `adb install -d`, `pm clear`, or any command that removes app data. If Android rejects the update for signer or version reasons, stop and diagnose the mismatch rather than uninstalling.

7. **Launch and verify.** Start the app:

   ```sh
   adb shell am start -W -n com.github.sayedmurtadha.anothersheet/.MainActivity
   ```

   Verify `versionCode` with `dumpsys package`, check startup logs for a fatal exception or missing JS bundle, and ask the user to confirm the expected screen and existing entries are present. Release builds are not debuggable, so `run-as` cannot be used to inspect private SQLite files; do not interpret that limitation as proof that data is missing.

## Safety Notes

- Never uninstall or clear storage to solve an update/signature failure when user data matters.
- Never report data preservation as verified solely because `adb install -r` succeeded. It is the non-destructive update path; confirm the user's records remain visible in the app.
- The checked-in debug keystore is suitable only for this development device workflow. Before public distribution, configure a dedicated durable release keystore, back it up securely, and verify that it matches any already-distributed app signer.
- Do not commit generated APKs or alter unrelated working-tree changes unless explicitly requested.
