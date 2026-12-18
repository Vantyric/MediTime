# RC4 engineering evidence • 18 December 2026

Evaluation build 0.9.3 (7). Synthetic data only. This record covers project tests, not physical-device acceptance. See [selected observations](docs/rc4-verification.txt), [installation](INSTALLATION.md), [matrix](FEATURE-MATRIX.md) and [source checks](https://github.com/Vantyric/MediTime/actions/runs/50312986986).

## First-install experiment • iPhone 17 simulators, iOS 27.3

Same RC3 archive, separate fresh runtimes. Times are Baghdad local time.

- Early install at 17:10:53 preceded SpringBoard's initial snapshot at 17:11:33. The test failed despite authorization. An isolated native Swift probe on the affected simulator also received UNErrorDomain 2003 on three requests. Creating a category and clearing pending requests did not repair the missing client.
- In the delayed arm, initial source load at 17:11:28 preceded install at 17:11:30. SpringBoard registered the app with the default provider at 17:11:31. The first banner appeared without reboot.
- This is evidence of a simulator installation race. The OS dropping a request without a local client was verified. No assertion about the internals of a physical phone. [The helper](tests/apple/install-simulator.sh) waits for the current boot's source snapshot on 27.3 before installation. A timeout stops installation. Bypassing the helper can reproduce the original issue. App code cannot create a missing SpringBoard client.
- RC4 ran twice on newly created simulators, without reboot. Both registered the test and 30 ordinary requests. Each test observed the first banner and then a generic scheduled banner at 17:20 after terminating the app. Neither exposed the synthetic name or dose. The Settings app was launched during readiness diagnostics without changing permissions. [Simulator screenshot](docs/rc4-scheduled.png).

## Android 15 ARM64

The prior synthetic installation was updated. POST_NOTIFICATIONS revoke and regrant yielded 55, 0 and 55 alarms on resume. Zone changes are asynchronous. A sample during London reconciliation showed 38 alarms and an early Baghdad sample showed 48. The subsequent settled count was 55. Without a default network a forced background run in Dubai advanced the first alarm by one hour. The original instant returned in Baghdad. This does not establish automatic execution frequency.

The 17:17 appointment appeared in NotificationRecord at 17:17:40, matching the target identifier while asleep with swipe keyguard and power saver. Polling adds uncertainty. No exact-time guarantee. After reboot 55 alarms returned before app launch. No physical-device tests.

## Migration and privacy

Both emulators ran the original preview 0.1.0 and upgraded in place through 0.2.0, RC1, RC2, RC3 and RC4, without wiping between versions. One medicine and one recorded dose survived each step. iOS also checked details after each update. No downgrade, all-pairs or exhaustive feature-data claim. The automated suite separately imported five historical MT1 fixtures. See [reproduction](TESTING.md).

## Independent source check

A clean local export and a separate unauthenticated GitHub clone of 21a4786 used fresh npm ci and generated fresh native projects. Developer tools and shared dependency caches were reused. Both built an ARM64 APK and a signed simulator app. Gradle exhausted metaspace on the first clone attempt. The documented no-daemon command with a 1024 MiB metaspace limit succeeded. Both Podfile.lock files matched and pod install --deployment succeeded. The two Android JavaScript bundles matched. The iOS bundles contained different absolute build paths and differed in hash. Rebuilds are not byte-identical.

The independent clone passed 64 tests, TypeScript, lint, interrupted promotion, 16 MiB ENOSPC, stress, three-platform exports and five browser scripts. npm audit and OSV (521 packages) reported no findings. Redacted Gitleaks history scan found no leaks. The Android manifest includes INTERNET and legacy storage permissions through API 32. No remote account is needed. Native signing secrets, personal records and raw logs are excluded. These tests do not audit every button, VoiceOver, TalkBack, system backup, physical biometric prompt, battery behavior or prolonged unattended renewal.

The separate bilingual iOS journey passed in 100.233 seconds, including checkpoint restore after deleting the synthetic medicine and re-opening details. EraseQA then passed in 23.102 seconds. Only the empty-state data file remained in Documents after relaunch. This does not verify secure flash erasure or deletion of backups outside the app.

### Verification revision RC4.1
The initial RC4 tag passed local checks but the older hosted Gitleaks 8.24.3 flagged two generic API keys. Reproducing with that exact scanner located only ExpoLocalAuthentication and React-cxxstableapi under SPEC CHECKSUMS in native/Podfile.lock. These SHA-1 values matched two independent pod resolutions. Gitleaks 8.30.1 honors the existing path plus digest restrictions. The CI archive is pinned by SHA-256. RC4.1 packages and application source remain identical to RC4.
