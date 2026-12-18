# Project closed at v1.0.0-rc.4.1 • production approval withheld

The owner closed development on 18 December 2026. Historical pending checks remain documented limitations. The decision to retain local builds pending hardware validation was superseded by the owner’s closure decision.

- [x] Preserve baseline and document migration risks.
- [x] Build standalone arm64 Android evaluation package and iOS simulator app.
- [x] Exercise offline browser journeys, domain suite and schema checks.
- [x] Check local encrypted checkpoints on both simulators.
- [x] Import a legacy iOS portable copy through Android Downloads.
- [x] Import the legacy file through iOS Files and verify after relaunch on the simulator.
- [ ] Validate both directions with multi-profile images, older installations, disk full, lost keys and interrupted promotion.
- [ ] Verify scheduled delivery, removal, battery, reboot, time zones, locked screen, denied permission and extended inactivity on designated handsets.
- [ ] Verify OS authentication, background snapshots, system backups and exported file retention.
- [ ] Complete remaining feature matrix, accessibility and localization review.
- [ ] Reproduce passing native CI on a single candidate, verify production identities and signed installation.
- [ ] Approve final privacy disclosures and acceptance evidence before tag. Obtain separate authorization for stores.

No release tag, store submission or paid service is part of this preview.

## RC1 delta
- [x] Crash a child during rotation and read the last authenticated generation.
- [x] Exercise actual ENOSPC on an isolated desktop volume.
- [x] Check refusal to create a replacement key in the presence of encrypted files.
- [x] Exercise Android emulator keyguard, battery saver, permission changes, background reconciliation without connectivity and reboot. Recheck on physical devices before promotion.
- [ ] Measure long unattended renewal, DST and lock behavior on both physical platforms.
- [ ] Confirm signed production builds, accessibility readers, multi-profile image round trips and the remaining matrix.

## RC2 • HOLD for stable
The hosted source checks and local simulator builds do not establish physical-device delivery. Keep the real-device, unattended renewal, authentication and distribution gates open. See RC2-EVIDENCE.md.

## RC3 • HOLD for stable
- [x] Check forward MT1 imports from 0.1.0, 0.2.0, RC1 and RC2.
- [x] Exercise interruption during local reset and negative authentication decisions.
- [ ] Resolve initial iOS registration failures across clean installations and verify delivery on physical devices.
- [ ] Verify in-place upgrades, OS backup exclusion, actual biometric cancellation, unattended renewal and signed distribution.

## RC4 • HOLD for stable
- [x] First permission and terminated-app banners on two new iOS 27.3 simulators using the installer readiness check.
- [x] Five MT1 sources, offline Android worker, Android locked-screen observation, restart queue and simulator migration checks.
- [ ] Signed physical iPhone and Android device tests, biometric behavior, backup exclusion and real long-idle renewal. Keep the source and signing material local until all mandatory gates and recovery are verified.
