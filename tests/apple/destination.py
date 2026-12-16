"""Select the newest installed iPhone runtime compatible with the active SDK."""
import json
import re
import subprocess

def run(*args):
    return subprocess.check_output(args, text=True).strip()

sdk = tuple(map(int, run("xcrun", "--sdk", "iphonesimulator", "--show-sdk-version").split(".")[:2]))
devices = json.loads(run("xcrun", "simctl", "list", "devices", "available", "-j"))["devices"]
matches = []
for runtime, entries in devices.items():
    version = re.search(r"\.iOS-(\d+)-(\d+)", runtime)
    if not version:
        continue
    number = tuple(map(int, version.groups()))
    if number > sdk or number < (16, 4):
        continue
    for device in entries:
        if device["name"].startswith("iPhone") and device["state"] == "Shutdown":
            matches.append((number, device["name"], device["udid"]))
if not matches:
    raise SystemExit("No idle compatible iPhone runtime for SDK " + str(sdk))
print(max(matches)[2])
