# Reproduce the preview
Use Node 24 and npm. Clone https://github.com/Vantyric/MediTime and run npm ci. Use a disposable simulator with synthetic data.

- iOS on macOS with Xcode and CocoaPods. Run npx expo run:ios. Retain simulator signing for Keychain. For a standalone build use the workspace and Release configuration from .github/workflows/ios.yml.
- Android SDK and JDK 17. Run npx expo run:android or follow .github/workflows/android.yml for a standalone ARM64 evaluation APK. Android release configuration uses a development key. Never use that key for distribution.
- Browser. npm run web uses transient state. Local authentication, notification delivery, device backups and PDF sharing require native builds.

In Settings choose language and reminders. Back up before changing profiles or restoring. A device checkpoint shares the device key. Restore replaces all profiles and disables reminders. Review records and re-enable alerts. If a pending legacy copy is offered, inspect counts and keep an independent backup before replacing.
