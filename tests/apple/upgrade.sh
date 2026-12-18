#!/bin/bash
# Pass extracted apps in chronological order. Empty simulator, synthetic records.
set -euo pipefail
[[ $# -ge 2 ]]
out=$(mktemp -d "${TMPDIR:-/tmp}/meditime-upgrade.XXXXXX")
echo "$out"
cp "$(dirname "$0")"/{runner.rb,UpgradeQA.swift} "$out/"
cp "$out/UpgradeQA.swift" "$out/MediQA.swift"
(cd "$out" && ruby runner.rb)
device=$(xcrun simctl create MediTimeUpgradeQA com.apple.CoreSimulator.SimDeviceType.iPhone-17 com.apple.CoreSimulator.SimRuntime.iOS-27-3)
trap 'xcrun simctl shutdown "$device" || true' EXIT
caseName=testJourney
for app in "$@";do
  bash "$(dirname "$0")/install-simulator.sh" "$device" "$app"
  version=$(plutil -extract CFBundleShortVersionString raw "$app/Info.plist")
  echo "Testing $version"
  (cd "$out" && xcodebuild -project QA.xcodeproj -scheme MediQA -destination "platform=iOS Simulator,id=$device" -derivedDataPath Build -parallel-testing-enabled NO -only-testing:"MediQA/MediQA/$caseName" test >"$version.log" 2>&1)
  grep 'Executed 1 test, with 0 failures' "$out/$version.log" | head -1
  caseName=testRetained
done
