# RC2 engineering evidence • 17 December 2026

Evaluation only. No physical phones, store credentials or paid services. The [prior report](RC-REPORT.ar.md) and [RC1 logs](RC-EVIDENCE.md) remain historical. RC2 builds 4 and 5 share version 0.9.1. Only build 5 is attached. [Build 4 changes](https://github.com/Vantyric/MediTime/commit/29b5f34) and [build 5 changes](https://github.com/Vantyric/MediTime/commit/dfdb5ca) are distinct. Native builds were produced locally, using existing generated projects. No remote native equivalence claimed.

## Findings that prevent promotion

- A successful OS request can still disappear from the queue. Reconciliation now re-reads the outstanding IDs, retries missing requests and stale cancellations once, and reports persistent divergence. Synthetic adapter tests only. Permission revocation clears the queue. The explicit test request is independent of medicine alerts.
- On the iOS 27.3 simulator the first-permission alert UI check failed to find a banner in build 4. SpringBoard logged the addition at 14:03:34.923. This does not prove receipt. A follow-up run was interrupted. After a restart, controls stayed disabled during a notification sync. Build 5 bounds the UI wait and ignores stale results. An unresolved native operation may still hold up future queue operations. A visible sync failure means coverage is unknown.
- Background work was forced in an emulator without networking. Automatic execution after long inactivity, DST behavior on hardware, strict lock, OS-level backups, real power loss and production signing remain open. No battery improvement is inferred from the tests.

## Local Android emulator • Baghdad clock

Build 4 upgraded the synthetic 0.9.0 installation. The existing Sample survived. At 14:01:56 there were 57 RTC_WAKEUP entries. Revoking POST_NOTIFICATIONS and reopening gave 0 at 14:02:01. Regrant and resume gave 57 at 14:02:05. London moved the first alarm from 1797530400000 to 1797541200000, still 57 entries. Back in Baghdad the shift reversed. With no default network, switching to Dubai and forcing the registered WorkManager job moved the first epoch to 1797526800000. Registration survived reboot with 57 entries before relaunch.

A test record appeared during low power at 14:02:49 and separately with swipe lock at 14:03:57. The first ordinary appointment trial was interrupted. The repeat used an appointment named ClockTwo with a 14:14 target. We polled every two seconds. The notification tag matched the exact alarm epoch, unlike the independent tag=test checks. Times reflect observation, not measured sound or precise delivery latency.

## Data integrity and portability

- Isolated 16 MiB HFS+ image returned ENOSPC. Original ciphertext remained byte-identical and readable. The process-kill harness recovered after an interrupted rename and performed another verified save. See [disk test](tests/full-disk.mjs) and [crash test](tests/crash.mjs).
- Staged text must match the proposed ciphertext before authentication and rotation. The stale-write regression injects well-formed but different JSON at three stages using a mock decoder. Other tests exercise the real vault, wrong keys and absent key detection. No actual key was deleted.
- The StockQA simulator retained its synthetic Interval record through upgrade. A second synthetic profile, ArchiveQA, was added. The build 4 individual export was recovered from the app cache after interruption. The build 5 full export was captured from the same simulator during sharing. A navigation retry was necessary. The two files were independently checked with [the verifier](tests/verify-exports.mjs). The individual file was 585 bytes with one medicine, no family, reminders disabled. The full file was 653 bytes with one medicine and one additional profile. Both authenticated and validated as schema 2. No private keys, passwords or archives are included. No external share destination was used. The files contain no photos.
- Run instructions and fixture prerequisites are in [TESTING.md](TESTING.md). The Swift script is a reproduction aid. Separate runs were used for the two exports and the full-only retry used a longer startup wait.

## Build 5 checks

[GitHub Checks](https://github.com/Vantyric/MediTime/actions/runs/50039989054) passed for dfdb5ca including TypeScript, tests, export, lint errors, offline browser flows and the redacted history scan. npm audit reported no known issues. OSV scanned 521 npm packages from the lockfile. Native transitive dependencies were not exhaustively audited.

|Node 24 scope|Lines|Branches|Functions|
|---|---:|---:|---:|
|core.ts|95.54%|90.13%|96.92%|
|journal.ts|90.35%|87.76%|100%|
|vault.ts|100%|91.30%|100%|

51 tests passed, none skipped. The coverage table excludes UI and adapters. Stress observations from a single run with other builds active follow.

|Rows|Plan ms|Seal ms|Decode and verify ms|Process RSS bytes|
|---:|---:|---:|---:|---:|
|10000|2.73|29.31|30.50|125239296|
|100000|27.57|227.21|364.72|407994368|

## Simulator evidence excerpts

The local bilingual journey finished in 104.691 seconds on build 4 and 130.403 seconds on build 5, including launch after checkpoint restore and access to Edit. On build 5, Settings displayed “Reminder sync failed” but local records and the backup screen remained accessible. The timeout protects the UI only. A successful journey does not supersede the alert test.

The following extracts are from synthetic emulator runs. Times use Baghdad time unless explicitly marked otherwise.

On iOS 27.3 build 5, the log recorded permission granted but an error adding the test request. The log does not identify the underlying cause. The following lines are from the local system notification log and emulator probes. The trailing 1 after Asleep means low_power=1.

```text
2026-12-17 14:18:52.356 Df MediTime[8053:114c4] [com.apple.UserNotifications:Connections] [com.vantyric.meditime] Requested authorization [ didGrant: 1 hasError: 0 hasCompletionHandler: 1 ]
2026-12-17 14:18:52.385 Df MediTime[8053:114c8] [com.apple.UserNotifications:Connections] [com.vantyric.meditime] Added notification request: [ hasError: 1 hasCompletionHandler: 1 ]
Android build 4
scheduled Thu Dec 17 14:13:32 +03 2026 ['RTC_WAKEUP #4: Alarm{ba1895c type 0 origWhen 1797506040000 whenElapsed 105651 com.vantyric.meditime}', '    RTC_WAKEUP #12: Alarm{3ac0fdb type 0 origWhen 1797530400000 whenElapsed 24465651 com.vantyric.meditime}']
MATCH Thu Dec 17 14:14:24 +03 2026 NotificationRecord(0x0269413e: pkg=com.vantyric.meditime user=UserHandle{0} id=0 tag=mt-00-1797506040000 importance=4 key=0|com.vantyric.meditime|0|mt-00-1797506040000|10148: Notification(channel=default shortcut=null contentView=null vibrate=null sound=null defaults=0 flags=AUTO_CANCEL color=0x00000000 vis=PRIVATE)) showing=true
        mIsShowing=true mWakefulness=Asleep 1
Android build 5
scheduled Thu Dec 17 14:17:38 +03 2026 ['RTC_WAKEUP #4: Alarm{c0d5458 type 0 origWhen 1797506340000 whenElapsed 128663 com.vantyric.meditime}', '    RTC_WAKEUP #12: Alarm{4130707 type 0 origWhen 1797530400000 whenElapsed 24188662 com.vantyric.meditime}']
MATCH Thu Dec 17 14:20:05 +03 2026 NotificationRecord(0x03e62ebb: pkg=com.vantyric.meditime user=UserHandle{0} id=0 tag=mt-00-1797506340000 importance=4 key=0|com.vantyric.meditime|0|mt-00-1797506340000|10148: Notification(channel=default shortcut=null contentView=null vibrate=null sound=null defaults=0 flags=AUTO_CANCEL color=0x00000000 vis=PRIVATE)) showing=true
        mIsShowing=true mWakefulness=Asleep 1
iOS 26.5 build 5
Target 14:20
Scheduled banner MEDITIME, الآن, MediTime, Check your schedule
iOS 27.3 build 5
2026-12-17 14:20:06.912 Df MediTime[8409:12164] [com.apple.UserNotifications:Connections] [com.vantyric.meditime] Added notification request: [ hasError: 1 hasCompletionHandler: 1 ]
2026-12-17 14:20:06.912 Df MediTime[8409:12164] [com.apple.UserNotifications:Connections] [com.vantyric.meditime] Got 0 pending notification [ hasCompletionHandler: 1 ]
```

The Android 14:19 appointment was observed at 14:20:05 in build 5. The 65-second difference includes polling. Low-power mode, keyguard and timezone settings were restored. On iOS 26.5 a fresh simulator ran the scheduled medicine scenario with onboarding and permission handling added. The process terminated before the [generic banner](docs/ios26-scheduled.png) appeared. On iOS 27.3 the scheduled test stopped at the visible “Reminder sync failed” assertion, before waiting for delivery. OS logs showed errors and zero pending notifications. The cause remains unresolved. Do not use this candidate for dependable reminders.
