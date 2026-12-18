# Reproduce the preview
Use Node 24 and npm. Clone https://github.com/Vantyric/MediTime and run npm ci. Use a disposable simulator with synthetic data.

- iOS on macOS with Xcode and CocoaPods. Run npx expo run:ios. Retain simulator signing for Keychain. For a standalone build use the workspace and Release configuration from .github/workflows/ios.yml.
- Android SDK and JDK 17. Run npx expo run:android or follow .github/workflows/android.yml for a standalone ARM64 evaluation APK. Android release configuration uses a development key. Never use that key for distribution.
- Browser. npm run web uses transient state. Local authentication, notification delivery, device backups and PDF sharing require native builds.

In Settings choose language and reminders. Back up before changing profiles or restoring. A device checkpoint shares the device key. Restore replaces all profiles and disables reminders. Review records and re-enable alerts. If a pending legacy copy is offered, inspect counts and keep an independent backup before replacing.

## RC4
Native metadata is 0.9.3 (7). Use a fresh Git checkout of the release tag. npm ci must run the offline-worker postinstall hook. Expo's prebuild may recreate generated iOS and Android directories. Preserve local native customizations before any regeneration. The worker hook verifies Expo Background Task 58.0.15 source hashes and changes only connectivity constraints. scripts/with-worker.cjs adds Android keep rules on prebuild. Do not bypass hash failures.

For published packages verify the SHA-256 manifest first. On an isolated ARM64 Android emulator use adb install -r with its explicit serial. On Apple Silicon extract the simulator zip with ditto -x -k and install MediTime.app using the helper below. The zip cannot be installed on an iPhone. The Android signing identity is for testing only.

### Reproducing iOS 27.3 registration
On an Apple Silicon test Mac with iPhone 17 runtime iOS 27.3 and Ruby xcodeproj, run `bash tests/apple/registration.sh /absolute/path/MediTime.app control` then repeat with `scheduled`. Each creates an isolated simulator. The control tests initial permission before and after restarting that simulator, retaining a nonzero result on initial failure. The scheduled case checks both banners without an intervening restart. Logs stay local. The script shuts down its own simulator and leaves it for inspection. Do not run reset tests on personal profiles.

### Install RC4 evaluation files
Download the APK, simulator ZIP and SHA-256 manifest from the same release. In that directory use a fresh, synthetic test profile. Substitute your paths, selected emulator serial and simulator UUID.

```sh
shasum -a 256 -c MediTime-rc.4-SHA256.txt
adb -s "$ANDROID_SERIAL" install -r MediTime-1.0.0-rc.4-arm64.apk
ditto -x -k MediTime-1.0.0-rc.4-iOS-Simulator.zip extracted
bash tests/apple/install-simulator.sh "$SIMULATOR_UUID" "$PWD/extracted/MediTime.app"
```

The script comes from the tagged repository. On iOS 27.3 it waits for SpringBoard's initial notification-source load in the current boot. If the log is unavailable it stops before install. This is a simulator workaround and can require adaptation when Apple changes diagnostics. On an existing affected test simulator, reboot first and retry the test alert. Do not uninstall to repair notification registration.

### Rebuild from a fresh checkout on Apple Silicon
Use Node 24 with npm lifecycle scripts enabled, JDK 17 with ANDROID_HOME and SDK 36, Xcode 27.3, CocoaPods 1.17 and the iOS 27.3 simulator runtime. The first build requires access to dependency registries. Use a new destination name if the folder exists.

```sh
git clone --branch v1.0.0-rc.4.1 https://github.com/Vantyric/MediTime.git MediTime-rc4
cd MediTime-rc4
npm ci
npm test
npx tsc --noEmit
npx expo prebuild --no-install
cp native/Podfile.lock ios/Podfile.lock
(cd ios && pod install --deployment)
(cd ios && NODE_ENV=production xcodebuild -workspace MediTime.xcworkspace -scheme MediTime -configuration Release -destination 'generic/platform=iOS Simulator' -derivedDataPath ../BuildIOS ONLY_ACTIVE_ARCH=YES ARCHS=arm64 build)
(cd android && NODE_ENV=production ./gradlew --no-daemon '-Dorg.gradle.jvmargs=-Xmx2304m -XX:MaxMetaspaceSize=1024m' :app:assembleRelease -PreactNativeArchitectures=arm64-v8a -Pkotlin.compiler.execution.strategy=in-process --max-workers=2)
```

Find the application in BuildIOS/Build/Products/Release-iphonesimulator and Android APK in android/app/build/outputs/apk/release. These are functional rebuilds. Compare release hashes to downloads only. No private signing material is provided.
