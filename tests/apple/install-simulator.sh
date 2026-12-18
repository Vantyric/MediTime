#!/bin/bash
# Only for a developer-selected simulator. Never reset a device or its data.
set -euo pipefail
device=${1:?Pass a simulator UUID}
app=${2:?Pass the extracted MediTime.app}
[[ -d "$app" && "$(plutil -extract CFBundleIdentifier raw "$app/Info.plist")" == com.vantyric.meditime ]]
xcrun simctl bootstatus "$device" -b
# On a fresh iOS 27.3 runtime bootstatus can precede SpringBoard's
# notification-source snapshot. An install during that gap can be missed.
if xcrun simctl list devices -j | python3 -c '
import json,sys
devices=json.load(sys.stdin)["devices"]
sys.exit(0 if any(d["udid"]==sys.argv[1] for d in devices.get("com.apple.CoreSimulator.SimRuntime.iOS-27-3",[])) else 1)' "$device"; then
  ready=false
  for ((i=0;i<60;i++)); do
    lines=$(xcrun simctl spawn "$device" log show --last boot --style compact --predicate 'process == "SpringBoard" AND category == "DataProviderFactory" AND eventMessage CONTAINS "notificationSourcesDidInstall" AND eventMessage CONTAINS "initialLoad=1"' 2>/dev/null || true)
    if grep -Fq 'initialLoad=1' <<<"$lines"; then
      printf '%s\n' "$lines" | grep -F 'initialLoad=1'
      ready=true
      break
    fi
    sleep 2
  done
  if [[ "$ready" != true ]]; then
    echo 'SpringBoard notification source readiness not observed. Installation not attempted.' >&2
    exit 1
  fi
fi
xcrun simctl install "$device" "$app"
