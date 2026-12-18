# MediTime · دوائي

**Final project release · [v1.0.0-rc.4.1](https://github.com/Vantyric/MediTime/releases/tag/v1.0.0-rc.4.1)** · Development closed 18 December 2026. The verified RC4 build 7 is retained unchanged. This is an evaluation project with no medical or production certification. Physical phones, real biometric prompts, long unattended delivery, system backups and production signing remain unverified.

[Android ARM64 test APK](https://github.com/Vantyric/MediTime/releases/download/v1.0.0-rc.4.1/MediTime-1.0.0-rc.4-arm64.apk) · [Apple Silicon simulator ZIP](https://github.com/Vantyric/MediTime/releases/download/v1.0.0-rc.4.1/MediTime-1.0.0-rc.4-iOS-Simulator.zip) · [Installation and checksums](INSTALLATION.md) · [Limitations](KNOWN-LIMITATIONS.md)

<img src="assets/icon.png" width="72" alt="MediTime clock">

![Checks](https://github.com/Vantyric/MediTime/actions/workflows/check.yml/badge.svg)

[العربية](README.ar.md) · MIT · Mohammed Hussein Kazem Kareem

A local-first medication organizer for iOS and Android. **v1.0.0-rc.4.1 • evaluation only.** Native version 0.9.3 (7). Use synthetic data during evaluation. Do not rely on alerts for medical decisions. Follow your prescriber’s directions.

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

Add a medicine with prescribed dose text, ISO dates up to ten years apart, weekdays and comma-separated 24-hour times. Western, Arabic and Persian digits are accepted in schedule and inventory fields. Inventory supports three decimal places. Set stock units per entry explicitly. Recording taken deducts the configured quantity when sufficient stock exists. Edit inventory after a refill. The home screen flags low stock. Tap a different outcome to correct a record.

Enable local reminders in Settings. Reopen daily and after time zone changes. The scheduler keeps the nearest 60 distinct instants. It scans 30 days and expands to 366 days for sparse schedules. It may also schedule a renewal prompt. The OS controls whether and when background renewal runs. OS permissions, power saving and clock changes may suppress or delay alerts. Choose a snooze interval inside the app. History counts unmarked entries as missed after one hour for reporting only. Adherence divides scheduled doses recorded as taken by resolved scheduled entries including skips. Manually logged as-needed records are excluded. Deleting a medicine retains history.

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

## Features since 0.2.0
Local family profiles, visits, archive, refill and fractional stock, reversible restore, optional system authentication, reminder status and a test alert. Experimental. An active profile is a filter rather than an access boundary. No OCR, widgets or wearable integration.

[Installation](INSTALLATION.md) · [Testing](TESTING.md) · [Acceptance](FEATURE-MATRIX.md) · [0.2.0 archive](MediTime-Final-Report.md) · [Limitations](KNOWN-LIMITATIONS.md)

## Verified build
[RC downloads](https://github.com/Vantyric/MediTime/releases/tag/v1.0.0-rc.4.1) · [Previous RC3 report](RC3-REPORT.ar.md) · [Evidence](RC4-EVIDENCE.md) · [Acceptance](FEATURE-MATRIX.md)

<img src="docs/large-ar.png" width="255" alt="Arabic large controls"> <img src="docs/range.png" width="255" alt="Filtered report with status bars">

Use **As needed without reminders** for manual logging only. Choose **Log intake now** after an event, then confirm. The app records one entry per minute per medicine. It does not suggest a dose. In Privacy, use **Back up current person** to export independently. Give a new unique name and choose **Import one profile** to add without replacing the household. Full restore replaces all profiles and disables reminders. Do not downgrade a live vault.

Run npm ci with lifecycle scripts enabled. The version-checked installation hook removes the default network requirement for the local Expo worker. Android compiles that module from source. Regenerate native projects in a fresh development copy after changing native settings. See [build notes](INSTALLATION.md).

### RC4 verification
After submitting reminders, MediTime reads the system queue and retries missing entries once. An incomplete refresh is reported. While active, the UI requests a refresh roughly every 15 minutes. The OS may delay background work. Reopen daily and after travel. The new profile photo control accepts a small JPEG and includes it in the encrypted record. Only use synthetic fixtures during evaluation.

<img src="docs/profile-photo.png" width="260" alt="Profile photo and profile switcher in the offline browser test">

**RC4 warning** • Test alerts now check registration and flag a missing request. iOS 27.3 simulator runs exposed a missing local notification client. Use [the simulator installer](INSTALLATION.md) to wait for SpringBoard before first install. Confirm banner delivery separately. Delivery remains unproven on phones. Do not depend on this build for medication reminders.

[Migration fixtures](tests/fixtures) exercise five previous exports. Interrupted erase can resume after an authenticated empty snapshot was committed. Copies already shared outside the application remain the recipient’s responsibility.

[First-install verification and limitations](RC4-EVIDENCE.md)

<img src="docs/rc4-scheduled.png" width="225" alt="Generic reminder on the iOS 27.3 simulator after closing the app">
