# Test evidence • 0.2.0 • 16 December 2026
Application source f642115. Follow-up 897d8fb changes only the XCTest harness. No production signing.

|Scope|Evidence|Outcome|
|---|---|---|
|Node 24|30 tests including delayed writes, recovery, migration boundaries, denial and family separation|PASS|
|Line / branch / function coverage|core.ts 92.76 / 88.06 / 97.56, journal.ts 92.45 / 95.65 / 100, vault.ts 100 / 92.31 / 100 percent|PASS|
|Web offline|tests/ui.mjs and tests/journey.mjs with 14 browser screenshots and width checks|PASS|
|Android 15 emulator|Upgrade detected previous generation and a pending copy containing two records. Inspected, restored, restarted and saw both. Saved checkpoint, rolled back, restored.|PASS|
|Android DocumentsUI|Opened an older portable iOS MT1 fixture in Downloads. Confirmed replacement and observed Taken 1 / 2 after restart.|PASS|
|iOS 27.3 local|XCTest created Sample, recorded Taken, restarted, saved device checkpoint, removed medicine, restored it and checked Details. 69.057 seconds.|PASS|
|Cloud iOS initial|[Run 49885333322](https://github.com/Vantyric/MediTime/actions/runs/49885333322) built and launched successfully, then failed at Details after restore. A stale or disabled button is a hypothesis only.|FAIL|
|Android CI|[Arm64 build and signature check](https://github.com/Vantyric/MediTime/actions/runs/49885364490)|PASS|
|Checks|[Node, web, types, lint, export and secrets](https://github.com/Vantyric/MediTime/actions/runs/49885333812)|PASS|
|Physical phones|No production identity or designated test handset|BLOCKED|

Coverage is from node --experimental-test-coverage --experimental-strip-types --test tests/app.mjs. No UI or device adapter coverage percentage inferred.

Android alert timing, Baghdad. First attempt at 22:33:14 lacked a confirmed trigger. Second alarm target 22:43:39.604, observed by polling at 22:50:25 across a clock gap. Unable to distinguish sleep, OS delay or late observation. Fresh emulator run 22:52:10, observed at 22:52:21 with monotonic interval 11.13 seconds for a 10-second request. No guarantee of precision. Earlier 0.1 observations are historical only.

Node synthetic performance, single runs. 100 medicines and 10k rows: generate 48 ms, plan 34 ms, encrypt 141 ms, decode + validate 57 ms, RSS 124305408 bytes. 1000 medicines and 100k rows: 801, 85, 292, 296 ms respectively, RSS 399671296 bytes. Two profiles, no photos, 100 dates. This does not measure whole-app latency, continuous use, real phone memory or battery. No supported upper bound established.

Additional simulator verification. From an empty English profile on iOS 27.3, entered a synthetic password and selected the legacy MT1 file in Files → Browse → On My iPhone. Confirmed replacement, checked Taken 1 / 2, terminated, relaunched and checked it again. Local standalone XCTest passed in 64.283 seconds. This fixture and password remain outside the public repository. Separate Node checks cover encrypted family state with overlapping medicine IDs, invalid second-profile history, leap-day intervals and the 31st of short months.

The intermediate local XCTest at 897d8fb timed out at Save when waiting for a scrollable button to be hittable. The revised test waits for enabled state, lets XCTest scroll on tap and additionally cold-starts after restore.

Final local verification **PASS**. Verified SHA-256, extracted the delivered simulator ZIP, verified the app signature and installed that exact copy on the isolated simulator. The final XCTest passed in 101.111 seconds with 0 failures, including cold launch after restore and opening Details through to the Edit control. This does not certify GitHub-hosted execution. [Intermediate hosted retry](https://github.com/Vantyric/MediTime/actions/runs/49889970138) was queued at the reporting cutoff and uses the intermediate harness.

## Hosted follow-up at 23:46 Baghdad

Cancelled the superseded queued intermediate harness. [Checks on c9f25db](https://github.com/Vantyric/MediTime/actions/runs/49891622925) passed. The [first attempt](https://github.com/Vantyric/MediTime/actions/runs/49891648560/attempts/1) built and launched twice but XCTest timed out launching the app. The [unchanged retry](https://github.com/Vantyric/MediTime/actions/runs/49891648560/attempts/2) passed including the bilingual journey, checkpoint, restart and Edit assertion in 116.414 seconds, zero failures. Cause of launch timeout remains unknown. Subsequent commit updates documentation and acceptance records only.

## RC1 — 17 December 2026
The preceding sections document 0.2.0. See the [RC evidence](RC-EVIDENCE.md) for the candidate, 44 passing Node tests, standalone file-system checks, coverage, Android system observations, iOS and web results. The [acceptance matrix](FEATURE-MATRIX.md) identifies which results remain historical.
