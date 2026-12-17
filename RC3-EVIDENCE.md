# RC3 verification • 2026-12-17 • Baghdad (UTC+3)

Release binaries built from [480db3a](https://github.com/Vantyric/MediTime/commit/480db3a). Later changes are test harnesses, evidence and documentation only. Native version 0.9.2 (6). Match both files against the release SHA-256 manifest. Android v2 test certificate SHA-256 fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c. The extracted ARM64 simulator app passed codesign verification. No signed iPhone build or production Android signing.

## Test scope

- [Checks on the application revision](https://github.com/Vantyric/MediTime/actions/runs/50043363836) passed including type check, lint, Expo exports, browser regression, stress, audit and redacted history scan. The [preceding run](https://github.com/Vantyric/MediTime/actions/runs/50043270729) failed on a stray reference in a checkpoint error handler. Both packages were rebuilt after removing it.
- Local npm test and coverage rerun each passed 60/60, zero skipped. Measured lines/branches/functions were 97.71/92.22/94.25 percent for the instrumented files, excluding the native UI. See [tests](tests/app.mjs) and [fixture provenance](tests/fixtures/README.md).
- Local tests/crash.mjs recovered an authenticated generation and saved after an interrupted promotion. tests/full-disk.mjs returned ENOSPC on a dedicated 16 MiB macOS image without changing the authenticated primary. tests/stress.mjs processed 1,000 medicines and 100,000 log items, 16,054,141 bytes, process RSS 412,008,448 bytes. Not a phone memory benchmark. npm audit reported zero vulnerabilities. OSV-Scanner checked 521 packages from package-lock.json with no issues reported.
- MT1 import, revalidation, isolation and re-encryption cover four source versions. Not every in-place binary upgrade or historical device keychain. Fault injection covers interrupted cleanup of encrypted generations. App-controlled export caches are cleared during normal reset. Crash recovery for shared files, print output and OS/device backups is not established. Authentication callback failures were exercised without real biometric enrollment.
- The Node queue test models 9,600 quarter-hour reconciliations across 100 days. No second add for a confirmed time, including late registration. Rolling 60 slots plus optional renewal only. The 360-minute background request is opportunistic. No measured unattended 100-day delivery or guaranteed wake. Check daily and after travel.

## iOS 27.3 • iPhone 17 simulators

Captured SpringBoard rejection on RC2 at 14:18:52.382 just after authorization. On the pre-correction RC3 test build both simulator instances also dropped the first request and retry at 14:33:46 and 14:33:47. A restart plus a separate native diagnostic with the same identifier had previously allowed RC2 to register 61 requests. That combined intervention was inconclusive. No diagnostic app was installed on the final control devices.

Two separate fresh iPhone 17 simulators were rebooted after installation and before first launch. Both initial test banners appeared. Each log contained 31 successful adds (one test and 30 scheduled), and 30 pending. Timers fired at 14:37:46.018 / 14:37:46.869 and 14:39:00.014 / 14:39:00.014. Both terminated-app checks located “Check your schedule” without synthetic name or strength. Full tests passed in 141.673 s and 139.445 s. See [selected log lines](docs/rc3-verification.txt).

On a third simulator the same final archive failed on first grant at 14:39:53.820 and retry at 14:39:55.034. SpringBoard dropped both records because the local client did not exist. After reboot without reinstall, the request was accepted at 14:41:02.209 and the timer fired at 14:41:12.215. XCTest found the banner. The grant persisted through the reboot. The observed failure is at OS registration. Why the client is absent remains unresolved. A bounded retry alone did not fix it. Matrix 61 remains failed. Row 68 applies only after restart. See [reproduction](INSTALLATION.md). The wrapper was syntax checked and its three Xcode project variants generated. We ran the individual test cases directly.

Use tests/apple/runner.rb with FRESH_SCHEDULED_TEST=1 on isolated empty simulators. Install the extracted archive, reboot before first launch for the recovery variant. The test grants permission, presses Home, checks the test banner, adds a synthetic medicine, terminates MediTime and checks the generic banner without its name or dose. To isolate the initial permission path on a separate clean simulator, run just through the first banner assertion and repeat after reboot without reinstalling. Inspect the UserNotifications log for the app identifier, separately from XCTest banner assertions.

The separate Arabic-to-English journey (138.095 s) restored Taken 1 / 2, reopened the app and inspected details. On the same dedicated MediTimeRC3Journey simulator, SYNTHETIC_RESET_TEST=1 then verified the sample profile, erased it, relaunched and checked onboarding (25.175 s). Documents before contained checkpoint, data, prev and protect. Only data remained after. This is a logical reset, not a physical flash sanitization claim.

## Android emulator • API 35

Updated the synthetic ARM64 installation using adb install -r. Revoked POST_NOTIFICATIONS, reopened, granted and reopened. Counts 57 → 0 → 57. Foreground London change gave 61 then Baghdad 57. With no default network a forced JobScheduler run in Dubai moved the first alarm from 1797530400000 to 1797526800000, restored in Baghdad. The 14:40 appointment was observed at 14:40:55 with the matching tag, swipe keyguard showing, screen asleep and low power enabled. Observation time includes polling delay. 57 alarms returned after reboot before reopening. Restored the emulator settings. No exact-time guarantee.

## Limits

Physical Android, iPhone, iOS low power and lock, unattended renewal, production identity and store readiness remain open. Historical results in [the matrix](FEATURE-MATRIX.md) retain their original scope. Do not rely on this candidate for medical reminders.
