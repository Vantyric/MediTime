#!/bin/bash
# Diagnose a fresh simulator separately from the post-install reboot condition.
set -euo pipefail
app=${1:?Pass the extracted MediTime.app path}
mode=${2:-control}
[[ -d "$app" && "$(plutil -extract CFBundleIdentifier raw "$app/Info.plist")" == com.vantyric.meditime ]]
case "$mode" in
  control) export REGISTRATION_TEST=1 ;;
  scheduled) export FRESH_SCHEDULED_TEST=1 ;;
  *) echo 'Use control or scheduled' >&2; exit 2 ;;
esac
out=$(mktemp -d "${TMPDIR:-/tmp}/meditime-registration.XXXXXX")
echo "Evidence directory $out"
cp "$(dirname "$0")"/*.swift "$(dirname "$0")/runner.rb" "$out/"
device=$(xcrun simctl create "MediTime-$mode-$$" com.apple.CoreSimulator.SimDeviceType.iPhone-17 com.apple.CoreSimulator.SimRuntime.iOS-27-3)
trap 'xcrun simctl shutdown "$device" || true' EXIT
bash "$(dirname "$0")/install-simulator.sh" "$device" "$app"
cd "$out"
if ! ruby -rxcodeproj -e "" 2>/dev/null && command -v brew >/dev/null; then
  export GEM_PATH="$(brew --prefix cocoapods)/libexec:$(gem env gempath)"
fi
ruby runner.rb
run_case() {
  local code=0
  xcodebuild -project QA.xcodeproj -scheme MediQA -destination "platform=iOS Simulator,id=$device" -derivedDataPath Build -parallel-testing-enabled NO test >"$1.log" 2>&1 || code=$?
  xcrun simctl spawn "$device" log show --last 5m --style compact --predicate 'subsystem == "com.apple.UserNotifications" AND eventMessage CONTAINS "com.vantyric.meditime"' >"$1.os" || return 1
  return "$code"
}
clean=0
if [[ "$mode" == scheduled ]]; then run_case clean; exit 0; fi
run_case clean || clean=$?
xcrun simctl shutdown "$device"
xcrun simctl bootstatus "$device" -b
run_case restart
# A successful retry must not turn a clean-install failure green.
exit "$clean"
