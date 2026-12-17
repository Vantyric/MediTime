# Reproduce the preview
Use Node 24 and npm. Clone https://github.com/Vantyric/MediTime and run npm ci. Use a disposable simulator with synthetic data.

- iOS on macOS with Xcode and CocoaPods. Run npx expo run:ios. Retain simulator signing for Keychain. For a standalone build use the workspace and Release configuration from .github/workflows/ios.yml.
- Android SDK and JDK 17. Run npx expo run:android or follow .github/workflows/android.yml for a standalone ARM64 evaluation APK. Android release configuration uses a development key. Never use that key for distribution.
- Browser. npm run web uses transient state. Local authentication, notification delivery, device backups and PDF sharing require native builds.

In Settings choose language and reminders. Back up before changing profiles or restoring. A device checkpoint shares the device key. Restore replaces all profiles and disables reminders. Review records and re-enable alerts. If a pending legacy copy is offered, inspect counts and keep an independent backup before replacing.

## RC3
Native metadata is 0.9.2 (6). Use a fresh Git checkout of the release tag. npm ci must run the offline-worker postinstall hook. Expo's prebuild may recreate generated iOS and Android directories. Preserve local native customizations before any regeneration. The worker hook verifies Expo Background Task 58.0.15 source hashes and changes only connectivity constraints. scripts/with-worker.cjs adds Android keep rules on prebuild. Do not bypass hash failures.

For published packages verify the SHA-256 manifest first. On an isolated ARM64 Android emulator use adb install -r with its explicit serial. On Apple Silicon extract the simulator zip with ditto -x -k and install MediTime.app using xcrun simctl install with the dedicated simulator ID. The zip cannot be installed on an iPhone. The Android signing identity is for testing only.

### Reproducing iOS 27.3 registration
On an Apple Silicon test Mac with iPhone 17 runtime iOS 27.3 and Ruby xcodeproj, run `bash tests/apple/registration.sh /absolute/path/MediTime.app control` then repeat with `scheduled`. Each creates an isolated simulator. The control tests initial permission before and after restarting that simulator, retaining a nonzero result on initial failure. The scheduled case restarts after installation before testing both banners. Logs stay local. The script shuts down its own simulator and leaves it for inspection. Do not run reset tests on personal profiles.
