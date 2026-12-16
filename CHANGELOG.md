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
