# Release candidate evidence • 17 December 2026

Application commit 9136b15, baseline 796f3df. Synthetic records only. All physical-device checks excluded by owner direction. Native metadata 0.9.0 build 3 maps to v1.0.0-rc.1, never to a stable tag. Use the release checksums to identify binaries. No reproducible binary equivalence to the hosted builds is claimed.

## Notification findings

The initial Android release crashed while starting WorkManager. R8 removed the constructor of WorkDatabase_Impl. The config plugin now preserves the required Room and worker classes. A second check found that Expo's default worker required connectivity and the prebuilt Android library ignored local source edits. The installation hook verifies two upstream source digests and removes their network constraint. Android explicitly compiles the task module from source. No other tasks or network clients were added. Re-review on SDK updates.

The first travel test kept the Baghdad absolute time in Dubai, displaying 22:00 instead of 21:00. The new conversion detects a discrepancy between Intl calendar fields and the runtime Date offset. It maps scheduled wall times with the current calendar and keeps snoozes absolute. The cache is bounded and cleared on refresh. DST gaps, repeated local times and travel while the process stays suspended need further testing.

|Android 15 ARM64 emulator, release APK|Observed evidence|
|---|---|
|Revoke permission and reopen|57 alarms became 0. UI displayed Denied.|
|Regrant permission and resume|57 alarms returned.|
|Foreground after London switch across midnight|58 alarms, next epoch 1797465600000. Back in Baghdad 57, next 1797530400000.|
|Offline background task after Dubai switch|With no active default network, manually triggering the registered job changed first epoch from 1797530400000 to 1797526800000 in the background. System queued a successor. Baghdad restoration reversed the shift.|
|Power saver|No active test notification before the run. With low_power=1 and screen dozing, a test record appeared at 00:52:05 Baghdad.|
|Reboot|57 RTC_WAKEUP entries counted before relaunch.|
|Keyguard|At 00:52:57 tag=test appeared while showing=true and the display was asleep. Swipe lock, no passcode.|

On iOS, resuming after permission approval initially cancelled the explicitly requested test when medicine alerts were off. Reconciliation now preserves that test. On a fresh installation tests/apple/AlertQA.swift tapped السماح and found the SpringBoard banner “MediTime, اختبار • Test” in a passing 20.816 s run.

Only test notifications were observed arriving. Registration and pending alarms are separate evidence. The job was forced to run, so the result cannot establish automatic six-hour execution. A 100-day clock jump is a domain simulation, not a field study.

## Reproduction on a dedicated Android emulator

1. Install the signed evaluation APK over a synthetic profile with a future schedule. Verify synthetic history. Do not use personal records. Capture initial time zone, permission, power and keyguard settings.
2. In Settings enable reminders. Compare the count with the RTC_WAKEUP entries for com.vantyric.meditime in dumpsys alarm. Deny notifications, reopen, then regrant and resume.
3. Move between Baghdad, London and Dubai using the emulator time zone. Compare the stored epochs and displayed local times. With no default network and the app backgrounded, use the emulator job scheduler to trigger its own BackgroundTaskWork. Inspect the successor and restore time zone settings.
4. Use the ten-second test separately with power saving enabled and with the swipe lock showing. Check for a new tag=test record and verify keyguard or low-power state independently. Reboot and count pending alarms before opening the app. Return the emulator settings to baseline.

## Data safety

The 44 Node tests cover legacy MT1 validation, schema 2, wrong keys, seven journal mutation failures, interrupted staging, collisions across family profiles, manual records, custom ranges, dates and notification reconciliation. In addition, tests/crash.mjs terminates a child process after moving the primary to the previous generation. The parent recovered and wrote a third authenticated record. tests/full-disk.mjs mounted a new isolated 16 MiB HFS+ image. An oversized staging write returned ENOSPC, the encrypted primary remained byte-identical and decoded successfully. The volume was detached. Neither test removes the user's data. No mobile key was deleted.

An Android trial imported a legacy encrypted iOS MT1 fixture through Downloads as RCtest. Sample was visible there and in the original profile after a cold launch and profile switch.

A portable export for one person omits other profiles and disables alarms. Its additive import validates one person and a distinct name. Full restore still replaces everyone and disables alerts. Checkpoint reading tries the current, prior and staged copies. A lost device key is unrecoverable from local ciphertext. A separate portable copy and its password remain necessary.

## Measurements

Node 24 coverage from the application tests, excluding UI and adapters.

|File|Lines|Branches|Functions|
|---|---:|---:|---:|
|core.ts|95.21%|89.55%|96.61%|
|journal.ts|89.81%|86.36%|100%|
|vault.ts|100%|91.67%|100%|

|Synthetic rows|Generate ms|Plan ms|Seal ms|Decode and verify ms|RSS bytes|
|---:|---:|---:|---:|---:|---:|
|10000|43.38|3.15|61.34|35.40|123764736|
|100000|319.12|29.22|211.91|224.89|401965056|

A prior run before streaming took 71.94 ms planning 100k rows at 393707520 bytes process RSS. Single-run measurements under variable build load. No reduction in total memory or battery use is established. Photos and large vaults remain a risk.

## Builds and testing

Local iOS 27.3 simulator, Xcode release configuration. Final simulator archive signature verified, extracted and installed on a fresh isolated iPhone 17 simulator. XCTest passed in 101.591 s including cold launch after restoring and finding Edit.
Browser tests ran offline after loading, including Arabic and Persian digits, right-to-left layout at width 340, large control height, custom date validation, JSON download and optional intake. The original RC browser test failed after 21:00 UTC because two buttons were labeled Taken. The test now fixes its local clock at noon. A second hosted run revealed locale-dependent ordering of the medicine list. The test now selects the fixture by name. The historical 0.2.0 results are retained separately.

Hosted evidence for the application revision is tracked in [Checks](https://github.com/Vantyric/MediTime/actions/runs/49913688965), [Android](https://github.com/Vantyric/MediTime/actions/runs/49913688728) and [iOS](https://github.com/Vantyric/MediTime/actions/runs/49913700839). See the release page for the final verification summary.

## Local simulator log extracts

Ordered by scenario. These are excerpts from synthetic runs. Reboot evidence includes only the first entry and the count.

```text
before Thu Dec 17 00:51:12 +03 2026 57 ['RTC_WAKEUP #13: Alarm{6ed3290 type 0 origWhen 1797530400000 whenElapsed 72576599 com.vantyric.meditime}']
denied Thu Dec 17 00:51:17 +03 2026 0 []
restored Thu Dec 17 00:51:21 +03 2026 57 ['RTC_WAKEUP #13: Alarm{b5c7c66 type 0 origWhen 1797530400000 whenElapsed 72576598 com.vantyric.meditime}']
London Wed Dec 16 21:51:26 GMT 2026 58 ['RTC_WAKEUP #12: Alarm{b3b59ac type 0 origWhen 1797465600000 whenElapsed 7776599 com.vantyric.meditime}']
Baghdad Thu Dec 17 00:51:31 +03 2026 57 ['RTC_WAKEUP #12: Alarm{e9c576f type 0 origWhen 1797530400000 whenElapsed 72576599 com.vantyric.meditime}']
before Thu Dec 17 01:51:34 +04 2026 ['RTC_WAKEUP #13: Alarm{e9c576f type 0 origWhen 1797530400000 whenElapsed 72576599 com.vantyric.meditime}'] Active default network: none
Running job [FORCED]
after Thu Dec 17 01:51:37 +04 2026 ['RTC_WAKEUP #12: Alarm{31881af type 0 origWhen 1797526800000 whenElapsed 68976599 com.vantyric.meditime}'] JOB androidx.work.systemjobscheduler:u0a148/6: 66365b6 @androidx.work.systemjobscheduler@com.vantyric.meditime/androidx.work.impl.background.systemjob.SystemJobService
before  low_power 1
asleep mWakefulness=Dozing queue 58
observed NotificationRecord(0x00fd62b5: pkg=com.vantyric.meditime user=UserHandle{0} id=0 tag=test importance=4 key=0|com.vantyric.meditime|0|test|10148: Notification(channel=expo_notifications_fallback_notification_channel shortcut=null contentView=null vibrate=null sound=null defaults=0 flags=AUTO_CANCEL color=0x00000000 vis=PRIVATE)) Thu Dec 17 00:52:05 +03 2026
delivered Thu Dec 17 00:52:57 +03 2026 NotificationRecord(0x0cf7d565: pkg=com.vantyric.meditime user=UserHandle{0} id=0 tag=test importance=4 key=0|com.vantyric.meditime|0|test|10148: Notification(channel=expo_notifications_fallback_notification_channel shortcut=null contentView=null vibrate=null sound=null defaults=0 flags=AUTO_CANCEL color=0x00000000 vis=PRIVATE)) showing=true
After reboot 57     RTC_WAKEUP #14: Alarm{7a6ec5d type 0 origWhen 1797530400000 whenElapsed 72468544 com.vantyric.meditime}
Executed 1 test, with 0 failures (0 unexpected) in 101.591 (101.598) seconds
t =     9.36s Tap "السماح" Button
Found banner true MEDITIME, الآن, MediTime, اختبار • Test
Executed 1 test, with 0 failures (0 unexpected) in 20.816 (20.819) seconds
```

[First approval banner on the iOS simulator](docs/ios-first-alert.png)

## Post-tag stock and calendar verification

The original tag retains 44 scoped passes. Two additional scenarios bring the live matrix to 46 passes out of 62 with no binary changes. See [the stock simulator screen](docs/ios-stock.png). The first XCTest attempt produced 20 instead of 2 in the entry field and stopped before saving. Another attempt timed out looking for Home on relaunch. The final test selects existing numeric text and only taps Home after the onboarding language change. On the same dedicated simulator, the interval test passed in 39.635 s with 2026-12-20 depletion and 2027-01-16 expiry. Web stock tests independently verified the 30/31-day warning boundary and January 31 monthly rollover through February. These UI checks cover displayed estimates only.
