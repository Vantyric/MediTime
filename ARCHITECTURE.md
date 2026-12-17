# Architecture

App.tsx holds screen state, bilingual labels and accessible controls. core.ts expands local calendar dates at noon to avoid adding fixed 24-hour intervals across DST. A medicine ID, local date and clock time identify each entry. Outcomes overlay generated schedules. Edits snapshot earlier entries. Rewriting past dates can introduce additional historical rows.

device.ts serializes reminder refreshes, diffs pending identifiers against distinct UTC instants across all local profiles and removes stale requests. Disabling reminders or denying authorization removes medication requests while preserving an explicitly requested test. A crash or OS rejection during rebuilding can leave a partial queue. No remote push service.

vault.ts authenticates JSON with XSalsa20-Poly1305 using a fresh 24-byte nonce. SecureStore holds a random 256-bit device key. Portable backups derive a separate key using PBKDF2-HMAC-SHA256 with 600000 iterations and the nonce as salt. A temporary file and previous generation support interrupted writes. A single encrypted snapshot avoids a native SQL encryption build dependency for small personal schedules. Photos and long histories increase memory and write cost. Profile on hardware before scaling.

Node 24 runs TypeScript domain tests without a Jest transform. Browser tests use Playwright and synthetic data. Native permission delivery, cold starts, DST gaps, restore failures, VoiceOver and TalkBack require device validation.

Navigation.tsx renders five primary tabs. App.tsx still hosts most screens. State schema 2 keeps the active person at the root for legacy compatibility. Other profiles live in family. journal.ts promotes verified writes, retains a prior generation and stores a protected pre-restore copy. device.ts also provides independent local checkpoints. See DATA-FLOW.md.

## RC1 changes
ReportsScreen.tsx and FamilyScreen.tsx consume the typed control interface in Controls.ts. The state owner and remaining routes stay in App.tsx. The schedule streams active occurrences and looks up explicit overrides by key. Manual records appear in history without planned rows. Device background tasks read only the committed encrypted primary, never create keys or promote files, and reuse the same notification reconciliation as foreground activation. In-process calls are serialized. Concurrent runtimes and arbitrary process death are not transactionally coordinated. No hardware timing guarantee.

## RC2
Queue reconciliation now observes system identifiers and performs at most one repair pass. The foreground clock reuses the existing timer. ProfilePhoto owns JPEG selection. Person projections include the optional portrait even when absent so switching to an empty profile cannot inherit the previous image.
