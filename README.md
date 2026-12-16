# MediTime · دوائي
<img src="assets/icon.png" width="72" alt="MediTime clock">

![Checks](https://github.com/Vantyric/MediTime/actions/workflows/check.yml/badge.svg)

[العربية](README.ar.md) · MIT · Mohammed Hussein Kazem Kareem

A local-first medication organizer for iOS and Android. **0.2.0 developer preview.** Use synthetic data during evaluation. Do not rely on alerts for medical decisions. Follow your prescriber’s directions.

<img src="docs/home.png" width="280" alt="Arabic schedule"> <img src="docs/medicines.png" width="280" alt="English inventory in dark mode">

Actual browser preview with fictional entries. Web keeps session state only and omits native features.

## Install and run

Use Node 24, npm, and either Android SDK with JDK 17 or macOS with Xcode and CocoaPods. Start a simulator or connect a development phone.

```sh
git clone https://github.com/Vantyric/MediTime.git
cd MediTime
npm ci
npm test
npx tsc --noEmit
npx expo run:android
# or npx expo run:ios
```

For UI checks run npm run web -- --port 8157 and then npm run ui with Chrome installed. This regenerates the screenshots. Run npx expo export --platform all to verify JS bundles.

## Use

Add a medicine with prescribed dose text, ISO dates up to ten years apart, weekdays and comma-separated 24-hour times. Use Western digits. Inventory supports three decimal places. Set stock units per entry explicitly. Recording taken deducts the configured quantity when sufficient stock exists. Edit inventory after a refill. The home screen flags low stock. Tap a different outcome to correct a record.

Enable local reminders in Settings. Reopen daily and after time zone changes. Only the next 60 alerts through day 30 are queued. OS permissions, power saving and clock changes may suppress or delay alerts. Choose a snooze interval inside the app. History counts unmarked entries as missed after one hour for reporting only. Adherence divides taken by resolved entries including skips. Deleting a medicine retains history.

See [architecture](ARCHITECTURE.md), [privacy](PRIVACY.md), [security](SECURITY.md) and [contributing](CONTRIBUTING.md).

## Android evaluation build

For a standalone ARM64 evaluation package, use the generated Expo Android project with its development signing configuration. Do not distribute this key as a production identity. Use an isolated emulator and fictional data.

```sh
npx expo prebuild --platform android
cd android
NODE_ENV=production ./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a -Pkotlin.compiler.execution.strategy=in-process
```

The output is app/build/outputs/apk/release/app-release.apk. Production signing and physical device validation are pending.

## iOS test environment

The standalone Release simulator build was exercised locally with Xcode 27.3. Run the iOS simulator workflow manually on GitHub or follow its commands on an isolated simulator. The test uninstalls the app from that simulator before installing a clean copy. Never point the test at an existing user environment. Keep simulator signing enabled for Keychain.

The iOS simulator build is for Apple Silicon Macs. It cannot be installed on a phone. Physical phone checks, production signing and evaluation of alerts under real power restrictions are still pending.

## 0.2.0 preview
Local family profiles, visits, archive, refill and fractional stock, reversible restore, optional system authentication, reminder status and a test alert. Experimental. An active profile is a filter rather than an access boundary. No OCR, widgets or wearable integration.

[Installation](INSTALLATION.md) · [Testing](TESTING.md) · [Acceptance](FEATURE-MATRIX.md) · [Arabic delivery report](MediTime-Final-Report.md) · [Limitations](KNOWN-LIMITATIONS.md)
