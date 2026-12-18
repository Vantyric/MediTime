# 0.1.0 · Development preview
Initial bilingual schedule, history, inventory, local alerts, encrypted snapshots and exports. Native verification pending.

## iOS verification · 2026-12-16

- Validate stored snapshots before using them and reject inconsistent dose history.
- Use Xcode's standard simulator signing so Keychain is available.
- Allow the form to scroll above the iOS keyboard. Use the native multiline editor with submit-to-blur for ordinary fields. Rapid XCTest input previously dropped characters with the single-line editor on iOS 26.5.
- Add a standalone XCTest target that compares the entered values, records a dose, restarts the app and verifies the retained name, dose and count before deletion.

## 0.2.0 preview • 2026-12-16
Reconcile reminders, preserve asynchronous writes, inspect legacy pending data, restore checkpoints, manage local profiles and visits, support fractional stock, calendar selection, period filters and optional device authentication. See FEATURE-MATRIX.md for actual test boundaries. No stable tag.

## v1.0.0-rc.1 • 17 December 2026
- Register offline background renewal, keep up to 60 distinct times plus a generic coverage prompt, reconcile local wall time after travel and preserve explicit notification tests across permission changes.
- Fix startup of minified Android builds, block overlay permission and guard upstream worker source edits by SHA-256.
- Stream planned occurrences, avoid generating reports on unrelated screens, split family and reports screens, support date ranges, status bars, localized digits and larger controls.
- Add manual as-needed logs, additive single-person restore, verified checkpoint fallback and extra missing-key guards.
- Exercise interruption, disk full, migration, reboot, keyguard, saver mode and offline recovery. See RC-EVIDENCE.md. No production signing or store submission.

## v1.0.0-rc.2 • 17 December 2026
- Check pending reminder identifiers, repair partial registration once, retry via background registration when possible and replenish during extended foreground use. Warn when limited coverage falls below one day.
- Handle DST gaps and folds in the travel conversion. Add tests for London, New York and Lord Howe.
- Verify staged content before rotation. Reject malformed MT1 encoding and oversized exports. Check the portable file before sharing.
- Add isolated profile JPEG controls, accessibility labels, a browser picker test and native export and scheduled reminder probes. Native evaluation version 0.9.1 (5).
- Build 5 bounds reminder UI waits while preserving the serialized native task queue. Pending native operations may still require an app restart. See RC2-EVIDENCE.md for the iOS simulator limitation.

## 1.0.0-rc.3 • 2026-12-17
- Verify the test request against the OS queue. Wait and retry once on a missing registration. Re-read regular requests before repairing missing IDs.
- Clear import fields on background, handle failed authentication, and resume interrupted deletion of internal backup generations after a verified reset.
- Add four historical MT1 samples, 100 simulated days of queue reconciliation and fault-injection tests.
- Native evaluation build 0.9.2 (6). See [test limitations](RC3-EVIDENCE.md).

## 1.0.0-rc.4 • 2026-12-18
- Wait for the initial SpringBoard notification-source load before installing on a fresh iOS 27.3 simulator. Test first authorization and a terminated-app reminder without restarting.
- Avoid confirming a stale test, coalesce concurrent tests and recheck late registration. Preserve test status separately from regular synchronization. Link to device settings when permission is denied.
- Verify CSV/JSON writes before sharing. Retry cleanup of known export cache files at startup. Release browser download URLs after use.
- Label bilingual controls for accessibility. Add RC3 MT1 coverage, native upgrade harnesses and a CocoaPods resolution snapshot.
- Native 0.9.3 (7), evaluation only. Physical-device acceptance remains open.

## 1.0.0-rc.4.1 • verification revision
The release keeps the exact RC4 build 7 files, names and digests. Updated the CI scanner to the locally verified Gitleaks 8.30.1. Version 8.24.3 flagged the two CocoaPods spec hashes at lines 2280 and 2310. The exception matches only those exact values in native/Podfile.lock. No application, dependency or signing changes.

## Project closure • 2026-12-18
The owner selected v1.0.0-rc.4.1 as the final evaluation release. The existing tag, application version and test binaries are unchanged. No medical, physical-device or production approval is implied. Earlier Arabic reports are archived for [0.1.0](docs/history/preview-0.1.0-ar.pdf) and [0.2.0](docs/history/preview-0.2.0-ar.pdf).
