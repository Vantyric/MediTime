"""Isolated AVD MediTimeUpgradeRC4 only. Supply APKs in ascending order."""
import subprocess
import sys
import time
import re
import xml.etree.ElementTree as ET

serial, *apks = sys.argv[1:]
pkg = 'com.vantyric.meditime'
if not re.fullmatch('emulator-[0-9]+', serial) or len(apks) < 2:
    raise SystemExit('Expected emulator serial, seed APK and upgrade APKs')


def adb(*args):
    return subprocess.check_output(['adb', '-s', serial, *args], timeout=120, text=True).strip()


def shell(command):
    return adb('shell', command)


def view():
    data = shell('uiautomator dump /sdcard/meditime-upgrade.xml >/dev/null; cat /sdcard/meditime-upgrade.xml')
    result = {}
    for node in ET.fromstring(data).iter('node'):
        for key in ['text', 'content-desc', 'hint']:
            label = node.get(key)
            if label:
                result[label] = list(map(int, re.findall(r'\d+', node.get('bounds'))))
    return result


def tap(label, scroll=False):
    for _ in range(7):
        items = view()
        if label in items:
            a, b, c, d = items[label]
            shell(f'input tap {(a+c)//2} {(b+d)//2}')
            time.sleep(1)
            return
        if scroll:
            shell('input swipe 390 1200 390 630 410')
        time.sleep(1)
    raise RuntimeError(label)


def fill(label, value):
    tap(label, True)
    shell('input text ' + value)
    time.sleep(1)
    shell('input keyevent BACK')
    time.sleep(1)


if adb('emu', 'avd', 'name').splitlines()[0] != 'MediTimeUpgradeRC4':
    raise SystemExit('Wrong AVD')
if shell('pm list packages ' + pkg):
    raise SystemExit('Expected a fresh test installation')
shell('wm size 780x1688; wm density 320')
for i, path in enumerate(apks):
    print('Installing', i, flush=True)
    adb('install', '-r', path)
    print(shell('dumpsys package ' + pkg + ' | grep versionName | head -1'), flush=True)
    shell('am start -S ' + pkg + '/.MainActivity')
    time.sleep(6)
    if i == 0:
        tap('English')
        tap('Get started')
        tap('＋ Add medicine')
        fill('Name', 'Sample')
        fill('Prescribed dose', 'Example')
        fill('Times 08:00,20:00', '00:00,23:59')
        tap('Save', True)
        tap('Home')
        tap('Taken')
    for _ in range(6):
        items = view()
        if 'Taken 1 / 2' in items and 'Sample · Example' in items:
            print('PASS retained dose and medicine', flush=True)
            break
        time.sleep(2)
    else:
        raise RuntimeError('Missing synthetic data')
    shell('am force-stop ' + pkg)
