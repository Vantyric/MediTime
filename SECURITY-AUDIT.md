# Security review • 16 December 2026
Internal engineering review using the [MASVS](https://mas.owasp.org/MASVS/) categories and [MASTG](https://mas.owasp.org/MASTG/) as a reference. No formal certification.

- STORAGE / CRYPTO. Kept XSalsa20-Poly1305, random 24-byte nonces and a 256-bit device key. MT1 portable copies use PBKDF2-HMAC-SHA256, 600000 iterations. Verify before replacing. File IO now awaits Expo 58 write and move promises. Corrupt or absent device keys must never trigger silent overwrites.
- AUTH. Optional OS authentication on return, before sensitive exports and destructive actions. Physical biometric enrollment and bypass resistance remain unverified. App lock is a UI gate, not a separate cryptographic identity.
- PLATFORM. No medication names in alerts. Android app backup disabled. Picker cache cleanup is best effort. iOS backup exclusion, task snapshots and system caches need review.
- CODE. Node tests exercise malformed input, wrong passwords, tampering, CSV formulas, asynchronous write completion and rollback. No independent penetration test, Semgrep or CodeQL run.
- SUPPLY CHAIN. npm lockfile, npm audit, OSV, redacted Gitleaks, static type and lint checks. Pin container images and action references by immutable digest before production.

## RC1 • 2026-12-17
Reviewed encrypted generation handling, task registration, profile import, exports, Android manifest and update paths. The two native task sources are SHA-256 checked before installation-time edits. Recheck these digests and network constraints when upgrading Expo. A single optional lock still protects the whole household. The foreground gates do not prevent the OS worker from processing a readable primary. Device storage restrictions may defer work. No endpoint or remote logging was added. The bundler and Xcode produced warning-level messages. Signing, screen snapshots, biometric fallback and third-party assessment remain open.

## RC2
Tested canonical MT1 envelope rejection, staged content matching, optional JPEG profile isolation and both iOS export scopes. Interrupted share can retain encrypted cache data. The export cap is checked after serialization, so very large records may still exhaust memory. One shared device key covers the household. npm and OSV checks do not certify the native SDKs.
