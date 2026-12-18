# Be Happy build checklist

This file is the running project checkpoint. Update it after each milestone so the next session can resume from the same state.

## Current checkpoint

- **Last checkpoint:** Prisma 8 foundation and the first authentication slice.
- **Current:** Milestone 2 — Authentication is in progress.
- **Next action:** Configure the real local auth/database environment, review a Prisma migration plan, and finish persistent rate limiting before treating auth as ready.
- **Verification:** `pnpm typecheck`, `pnpm lint`, and `pnpm build` pass. Prisma omits its URL only during Next's production build phase; runtime uses `DATABASE_URL`. Database migrations, real email delivery, Google OAuth, and sign-in flows have not been run.

## Milestones

### 1. Foundation — in progress

- [x] Replace the default starter page with the Be Happy landing page.
- [x] Add the approved brand colors (`#FFEFD2`, `#6AB0AF`, `#F5A89A`, `#FFF2A5`) as central theme tokens.
- [x] Derive light and dark surface, text, border, and accent tokens.
- [x] Make the landing page responsive and respect reduced motion.
- [x] Add English and Indonesian landing copy and a locale switch.
- [ ] Set up route-based `next-intl` locale handling for the whole app.
- [x] Adopt Prisma 8 Postgres contract/runtime APIs; add generated contract types and emit them before production builds.
- [ ] Verify a live database connection and apply a reviewed local migration.
- [ ] Add app-wide light/dark/system preference handling.

### 2. Authentication — in progress

- [x] Create the User, Account, Session, and VerificationToken contract models.
- [x] Add Auth.js with a custom adapter over Prisma 8 and protected-session helpers.
- [x] Implement email/password signup and login with bcrypt hashes.
- [x] Configure Google OAuth signup/login; runtime use still needs valid Google credentials and a migrated database.
- [x] Implement logout and JWT-backed persistent sessions.
- [x] Add localized login, signup, forgot-password, and reset-password screens.
- [x] Decide Google/email account linking behavior: reject automatic linking and show a clear sign-in message.
- [x] Require email verification and use Resend for verification and password-reset email delivery.
- [x] Implement expiring, one-time verification and password-reset tokens.
- [ ] Add persistent rate limiting for login, signup, and password reset.
- [ ] Apply and verify auth tables against a local database; do not apply to Supabase/production without explicit authorization.
- [ ] Add authentication tests with generated fixtures and a Google OAuth mock.

**Implementation note:** Auth.js's stock `@auth/prisma-adapter` uses the older Prisma Client API and does not support this Prisma 8 runtime, so the app now has a narrow custom Auth.js adapter. Credentials use JWT sessions (required by Auth.js Credentials); the Session table remains part of the contract for Auth.js compatibility and future session policy needs.

### 3. Encryption module

- [ ] Generate one random 256-bit DEK per user and wrap it with the environment KEK.
- [ ] Add AES-256-GCM encryption/decryption in `lib/crypto/` only.
- [ ] Add crypto tests for round trips, unique IVs, wrong keys, and tampering.
- [ ] Add the master-key placeholder to `.env.example` and document key backup/rotation.

### 4. Notes CRUD

- [ ] Add note validation and encrypted server-side note services.
- [ ] Assign ISO year/week in WITA at write time.
- [ ] Implement create, edit (preserving `happenedAt`), and confirmed hard delete.
- [ ] Add note form, list, cards, edited state, and localized copy.
- [ ] Verify every note query scopes by the authenticated user.

### 5. Weekly badge and calendar

- [ ] Implement and test WITA ISO-week helpers, including week 53 and Sunday/Monday boundaries.
- [ ] Add daily, weekly, monthly, and year overview views.
- [ ] Derive badge counts from note rows; do not persist counters.
- [ ] Add calendar navigation across all years and localized date labels.

### 6. Home page

- [ ] Show the gentle reminder when the current WITA week has no notes.
- [ ] Show the count, latest-note preview, and quick-add action when notes exist.
- [ ] Add localized copy and verify note previews are decrypted only on the server.

### 7. Profile and settings

- [ ] Edit display name and email-account password.
- [ ] Persist language and theme preferences across devices.
- [ ] Implement account deletion covering user, sessions, keys, and notes.
- [ ] Add localized screens and confirmation states.

### 8. Polish and accessibility

- [ ] Check light and dark themes and WCAG AA contrast.
- [ ] Check 375px, 768px, and 1280px layouts and 44px touch targets.
- [ ] Check keyboard navigation, focus states, and reduced-motion behavior.
- [ ] Add subtle interactions that match the product brief.

### 9. Launch preparation

- [ ] Add privacy and terms pages.
- [ ] Document production environment variables and master-key backup.
- [ ] Verify production build, typecheck, lint, unit tests, and E2E flows.
- [ ] Review deployment configuration and public signup readiness.

## Decisions still open in the PRD

- Export format for notes if export is included in the MVP.
- Whether to include first-note confetti/sparkle in the MVP.
