# Privacy
No account, analytics, advertising or server sync. Device files contain encrypted records and embedded images. Alerts use generic text. Image selection, printing, external share destinations and OS caches may keep copies. CSV, JSON and PDF are plaintext. Erasing records does not remove exports, system backups or original photos. Use trusted storage. Restore only backups you made.

Profiles share a vault, reminders and one optional device authentication gate. All profiles are included in encrypted backups. Profile deletion can leave data in protected local generations until full erase. External copies remain the user's responsibility. Local checkpoints are not portable between devices.

Background renewal reads the encrypted primary locally and briefly decrypts it in memory. It does not upload the schedule. Operating systems may expose the time and app identity. Single-person exports include that person's medication images, notes and history. Verify the selected profile and recipient before sharing. The task does not override a locked Keychain. The Android overlay permission is blocked in the RC.

Profile photos are optional. The encrypted profile and backups include the selected image bytes. Existing copies can retain an earlier photo after removal. No metadata stripping guarantee. A terminated share can leave encrypted export data in app cache. Anyone holding the file and password can read it.

RC4 attempts to remove the fixed-name MT1, CSV and JSON share cache files on startup as well as on normal completion and reset. A crash can still leave other cached files, including rendered PDFs. Device authentication controls the interface, and all profiles share one device key. The Android evaluation package declares network permissions through its native components. No cloud account, remote notification server or paid subscription is required.
