# Verification
Run npm ci, npx tsc --noEmit, npm test, node --experimental-test-coverage --experimental-strip-types --test tests/app.mjs and node --experimental-strip-types tests/stress.mjs.

Export the web app with npx expo export --platform web. Serve dist using python3 -m http.server 8157 -b 127.0.0.1 -d dist. Run npm run ui and node tests/journey.mjs from the project root with Chrome available. Screenshots regenerate under docs.

For Apple UI tests use the dedicated simulator workflow. It removes the test app before starting. Never run on a personal device with live records. Android local testing used the dedicated Android 15 ARM64 emulator and UIAutomator. Verify device copy, change data, restore, restart, compare records. Also test external file restoration and revoked permissions on hardware before promotion.

## Portable restore acceptance

Use one empty, disposable profile and an encrypted legacy MT1 fixture with a known count for the test date. Keep the passphrase outside Git. On iOS place it under On My iPhone, on Android use Downloads. In Settings → Privacy enter the password, tap Restore, select the file and verify the preview before confirming. Compare the recorded count and name, terminate the app completely and compare again. Confirm alerts remain off. Repeat with a wrong password and a corrupted copy, checking the original is intact. The December run verified the positive path and persisted count on both simulators. The negative cases ran only at the Node layer.

## Additional RC regression checks
- Run node --experimental-strip-types tests/crash.mjs on macOS or Linux. It terminates its own child and leaves the synthetic test directory intact.
- On macOS, provide an existing scratch directory to node --experimental-strip-types tests/full-disk.mjs /path/to/scratch. It creates and detaches its own bounded 16 MiB disk image. No user volume is filled.
- Run node tests/rc.mjs against the same development server as the browser journeys. It uses a fixed local noon, a narrow viewport and reduced motion.
- Run the standard iOS XCTest first on an isolated simulator. In a separate copy of tests/apple, run ALERT_TEST=1 ruby runner.rb to generate the notification test project. Target the same English-language app after the journey. The test accepts the notification prompt on this simulator, backgrounds the app and looks for the bilingual test banner. Do not run against a personal device.
- Android sequence and measured limits are in RC-EVIDENCE.md. The experiment used a dedicated emulator with test data. Never trigger scheduler jobs or change permission and battery settings on another device.

## Additional RC1 inventory checks

After the local web export is served on port 8157, run `node tests/stock.mjs`. It sets the browser date to January 31, 2027, disconnects the network after page load and creates independent profiles for each scenario. Two half-unit uses exhaust one unit on March 31 for the monthly fixture and February 3 for the three-day fixture. The warning boundary is 30 days inclusive. The displayed expiry is checked independently of the warning.

For the native stock test, run `STOCK_TEST=1 ruby runner.rb` in a separate copy of tests/apple before the usual Xcode test command, with a fresh dedicated iPhone simulator and the candidate app installed. The test creates a synthetic interval schedule, checks the input values and opens the expiry warning to inspect the displayed depletion date. Avoid crossing local midnight during the run. The test records synthetic data. Use an independent simulator for each run.

## RC2 verification

Run the existing web export on port 8157 and execute `node tests/portrait.mjs`. The browser creates a synthetic JPEG, imports it through the file input, switches profiles and verifies isolation, accessibility naming and removal.

Run the following native tests in separate copies of tests/apple, on isolated simulator data only. Use the existing runner and Xcode invocation with the following environment flags when generating each QA project.

- After MediQA and granting permission in AlertQA, run SCHEDULED_TEST=1. Avoid crossing midnight or coinciding with another alert. It adds a synthetic medicine, closes the process and looks for a generic SpringBoard banner. Failure to see it is inconclusive about OS delivery.
- After StockQA, run EXPORT_TEST=1. Replace QA_FIXTURE_PASSWORD only in a disposable copy of ExportQA.swift with a random numeric fixture of at least 12 digits. Capture both distinct MediTime.mt cache files during the share sheets on the dedicated simulator. Keep these and the fixture password outside Git. With MEDITIME_FIXTURE_PASSWORD supplied locally, run `node --experimental-strip-types tests/verify-exports.mjs individual.mt household.mt`. The Swift journey alone cannot establish successful export. This checks the pre-share payloads, not the final destination.

Use FRESH_SCHEDULED_TEST=1 for the clean simulator variant with onboarding and notification consent (tested on iOS 26.5).

### RC4 • isolated native upgrades

Supply local synthetic test builds with matching bundle identifiers and compatible signatures in ascending order. The first version must be 0.1.0. The input order exercised was 0.1.0, 0.2.0, RC1, RC2, RC3, RC4. The early previews are local historical builds, not required to compile the current app. Versioned MT1 fixtures run via npm test without any historical binary.

- iOS with Ruby xcodeproj available. Run `bash tests/apple/upgrade.sh first/MediTime.app second/MediTime.app ...` with the actual paths substituted. It creates a new iOS 27.3 simulator. Keep all versions in one day of local time for the daily count. Each step asserts one taken dose and medicine identity. Later steps also inspect details.
- Android with Python 3, adb, a new offline Android 15 ARM64 AVD named MediTimeUpgradeRC4 and no MediTime installation. Use `python3 tests/android/upgrade.py emulator-5588 preview.apk second.apk ...` with explicit emulator serial and all APK paths. The synthetic setup changes display size and density only on the test AVD. It checks the daily count and medicine text after each installation.
- Reboot and background timing require separate testing. A forced worker run only tests its implementation. Never use a personal profile for a reset test. Use SIMULATOR_DEVICE_NAME MediTimeRC4Journey on a new dedicated simulator for MediQA followed by EraseQA.
