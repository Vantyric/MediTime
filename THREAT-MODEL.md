# Threat model • 0.2.0
Assets include dose history, family names, phone-local visits, photos and portable copies. Boundaries are the unlocked device, encrypted files, OS key store, notification service and user-selected export destinations.

| Threat | Control | Residual risk |
|---|---|---|
| Lost locked phone | Secretbox + SecureStore, optional local authentication | Compromised OS, unlocked memory, task preview and screenshots remain risks |
| Another family member | Active profile limits normal queries | Anyone who unlocks the app can switch profiles. No independent access rights |
| Interrupted write | Verify temporary generation, retain previous, check legacy pending | Flash failure, absent key, simultaneous system failure or damaged generations |
| Forged import | Password authentication, size limit, schema checks | No malware scanning. Large valid input can cause memory pressure |
| Data disclosure | Generic alerts, explicit export confirmation | Alert times can reveal patterns. Exported files, caches and OS backups can persist |
| Clock changes | Local dates, reconcile on foreground | No guaranteed wake-up, old reminders until next refresh |
