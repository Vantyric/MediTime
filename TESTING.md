# Verification
Run npm ci, npx tsc --noEmit, npm test, node --experimental-test-coverage --experimental-strip-types --test tests/app.mjs and node --experimental-strip-types tests/stress.mjs.

Export the web app with npx expo export --platform web. Serve dist using python3 -m http.server 8157 -b 127.0.0.1 -d dist. Run npm run ui and node tests/journey.mjs from the project root with Chrome available. Screenshots regenerate under docs.

For Apple UI tests use the dedicated simulator workflow. It removes the test app before starting. Never run on a personal device with live records. Android local testing used the dedicated Android 15 ARM64 emulator and UIAutomator. Verify device copy, change data, restore, restart, compare records. Also test external file restoration and revoked permissions on hardware before promotion.

## Portable restore acceptance

Use one empty, disposable profile and an encrypted legacy MT1 fixture with a known count for the test date. Keep the passphrase outside Git. On iOS place it under On My iPhone, on Android use Downloads. In Settings → Privacy enter the password, tap Restore, select the file and verify the preview before confirming. Compare the recorded count and name, terminate the app completely and compare again. Confirm alerts remain off. Repeat with a wrong password and a corrupted copy, checking the original is intact. The December run verified the positive path and persisted count on both simulators. The negative cases ran only at the Node layer.
