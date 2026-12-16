# Architecture

App.tsx holds screen state, bilingual labels and accessible controls. core.ts expands local calendar dates at noon to avoid adding fixed 24-hour intervals across DST. A medicine ID, local date and clock time identify each entry. Outcomes overlay generated schedules. Edits snapshot earlier entries. Rewriting past dates can introduce additional historical rows.

device.ts serializes reminder refreshes, clears the app queue and rebuilds dated local triggers. A crash or OS rejection during rebuilding can leave a partial queue. No remote push service.

vault.ts authenticates JSON with XSalsa20-Poly1305 using a fresh 24-byte nonce. SecureStore holds a random 256-bit device key. Portable backups derive a separate key using PBKDF2-HMAC-SHA256 with 600000 iterations and the nonce as salt. A temporary file and previous generation support interrupted writes. A single encrypted snapshot avoids a native SQL encryption build dependency for small personal schedules. Photos and long histories increase memory and write cost. Profile on hardware before scaling.

Node 24 runs TypeScript domain tests without a Jest transform. Browser tests use Playwright and synthetic data. Native permission delivery, cold starts, DST gaps, restore failures, VoiceOver and TalkBack require device validation.
