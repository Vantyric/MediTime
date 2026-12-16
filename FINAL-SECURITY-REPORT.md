# 2026-12-16
npm audit and OSV-Scanner on package-lock.json returned zero known findings. Gitleaks with redaction passed on staged source and GitHub history scan. Biome lint at error severity and TypeScript passed. Warning-level diagnostics remain. Tests include ciphertext tampering, password failure, version rejection and delayed writes. No signing secrets or patient fixtures were added. These checks are not assurance of vulnerability absence.
See [threat model](THREAT-MODEL.md), [controls](SECURITY-AUDIT.md) and [limitations](KNOWN-LIMITATIONS.md). Biometric and missing-key recovery are not accepted for production.

## RC1 • 17 December 2026
npm audit returned zero known issues. OSV-Scanner inspected 521 packages in package-lock.json with no reported issue. These scans do not cover every native platform library, runtime permission or service. No independent certification. The release APK excludes overlay, microphone and camera permissions. Encrypted single-person export is separate from plain reports. Review [RC evidence](RC-EVIDENCE.md) and [updated risks](SECURITY-AUDIT.md).
