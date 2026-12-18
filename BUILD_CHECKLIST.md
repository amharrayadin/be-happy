# Be Happy build checklist

This is the running project checkpoint. Update it after each milestone so work can resume from the same state.

## Current checkpoint

- **Last checkpoint:** Milestones 1–9 implemented; the development Supabase migration is applied and verified.
- **Current:** All planned MVP implementation phases are built.
- **Latest UI update:** Language switching now shows an `EN`/`ID` segmented control, and theme selection uses accessible System/Sun/Moon icon buttons.
- **Latest navigation update:** Added a four-destination icon-and-label app navigation. It sits at the top on desktop and becomes a safe-area-aware bottom bar on mobile.
- **Next action:** Complete the remaining E2E and manual QA, provider-specific setup, and operator review of the public legal pages.
- **Database:** `migrations/app/20261218T0900_initial_auth_notes_rate_limit_notes` is applied to the authorized development database. `pnpm prisma db verify` previously confirmed its schema and contract signature match. No schema changes were needed for Milestones 6–9.
- **Latest verification:** After the language/theme switcher update, `pnpm typecheck`, `pnpm lint`, `pnpm test` (14 tests), and `pnpm build` pass.
- **Deferred QA:** There is no `tests/e2e` directory or `test:e2e` script yet. Auth E2E with generated fixtures and Google mock; note CRUD E2E; both-language and both-theme flows; manual 375px, 768px, and 1280px viewport, keyboard, and screen-reader checks; production email/OAuth and release verification remain pending.
- **Launch-specific:** Configure production Vercel/Supabase/Google/Resend settings, provide an operator contact channel, and review the included policy copy for the actual deployment.

## Milestones

### 1. Foundation — complete

- [x] Replace the default starter page with the Be Happy landing page.
- [x] Add approved brand colors (`#FFEFD2`, `#6AB0AF`, `#F5A89A`, `#FFF2A5`) as central theme tokens and derive light/dark semantic colors.
- [x] Make the landing page responsive and respect reduced motion.
- [x] Add English and Indonesian landing copy and locale switching.
- [x] Set up route-based `next-intl` locale handling for public, auth, and app pages.
- [x] Adopt Prisma 8 Postgres contract/runtime APIs and emit generated contract artifacts before production builds.
- [x] Verify a live database connection and apply the reviewed development migration.
- [x] Add app-wide light/dark/system theme selection with `next-themes`.

### 2. Authentication — implementation complete; E2E coverage pending

- [x] Create User, Account, Session, and VerificationToken contract models.
- [x] Add Auth.js with a custom adapter over Prisma 8 and protected-session helpers.
- [x] Implement email/password signup and login with bcrypt hashes.
- [x] Configure Google OAuth signup/login; runtime requires valid Google credentials.
- [x] Implement logout and JWT-backed persistent sessions.
- [x] Add localized login, signup, forgot-password, and reset-password screens.
- [x] Reject automatic Google/email account linking with a clear sign-in message.
- [x] Auto-verify email/password accounts at signup per developer request; keep Resend for password-reset email delivery.
- [x] Implement expiring, one-time verification and password-reset tokens.
- [x] Add persistent fixed-window rate limits for login, signup, and password reset, keyed by secret-hashed email and request address.
- [x] Apply and verify auth tables against the authorized development database.
- [ ] Add authentication E2E tests with generated fixtures and a Google OAuth mock.

**Implementation note:** The stock `@auth/prisma-adapter` targets the older Prisma Client API, so the project uses a narrow custom Auth.js adapter. Credentials use JWT sessions; the Session table remains in the contract for compatibility and future session policy needs.

**Rate-limit note:** Login limits are 8 attempts per email and 40 per address; signup limits are 5/20; reset requests and token submissions are 3/20 and 5/20. Windows are 15 minutes, and keys are HMACed with `AUTH_SECRET`.

### 3. Encryption module — complete

- [x] Generate a random 256-bit DEK per user and wrap it with the environment KEK.
- [x] Add AES-256-GCM encryption/decryption in `lib/crypto/` only.
- [x] Add crypto tests for round trips, unique IVs, wrong keys, and tampering.
- [x] Document master-key backup and rotation and add its placeholder to `.env.example`.

### 4. Notes CRUD — implementation complete; E2E coverage pending

- [x] Add note validation and encrypted server-side note services.
- [x] Assign ISO year/week in WITA at write time.
- [x] Implement create, edit (preserving `happenedAt`), and confirmed hard delete.
- [x] Add localized note form, list, cards, and edited state.
- [x] Scope every note query by the authenticated user.
- [ ] Add E2E create/edit/delete coverage with generated fixtures.

### 5. Weekly badge and calendar — complete

- [x] Implement and test WITA ISO-week helpers, including week 53 and Sunday/Monday boundaries.
- [x] Add daily, weekly, monthly, and year overview views.
- [x] Derive badge counts from note rows; do not persist counters.
- [x] Add calendar navigation across years and localized date labels.

### 6. Home page — complete

- [x] Show a gentle reminder when the current WITA week has no notes.
- [x] Show the current-week count, latest-note preview, and quick-add path when notes exist.
- [x] Localize the home states in English and Indonesian; decrypt only the latest preview on the server.

### 7. Profile and settings — complete

- [x] Edit display name and email-account password.
- [x] Persist language and theme preferences; apply saved preferences on credentials login and save changes from Profile.
- [x] Delete the authenticated account after email confirmation; User relations cascade to sessions, keys, accounts, and notes.
- [x] Add localized profile controls and confirmation state.

### 8. Polish and accessibility — implementation complete; manual QA pending

- [x] Centralize pastel and semantic colors; set separate foreground colors for light/dark primary and danger actions.
- [x] Add keyboard-visible focus styling for links, buttons, inputs, selects, and disclosure controls.
- [x] Use native modal dialogs for note and account deletion, including Escape handling and focus return.
- [x] Add a subtle 240ms badge pop-in and preserve reduced-motion behavior.
- [x] Add mobile and tablet layout adjustments for the landing page, home navigation, profile, legal pages, and calendar controls.
- [ ] Manually check WCAG contrast, keyboard/screen-reader behavior, and 375px, 768px, and 1280px layouts.

Contrast calculations for the main text/action pairs: light primary 4.78:1; dark primary 8.16:1; light muted text 4.58:1; dark muted text 8.57:1; light delete action 5.58:1; dark delete action 6.04:1. Manual review remains pending.

### 9. Launch preparation — implementation complete; deployment review pending

- [x] Add English and Indonesian privacy and terms pages linked from the public landing page.
- [x] Document production environment variables, database separation, OAuth/email setup, and master-key backup in README and `docs/production-launch.md`.
- [x] Keep `.env.example` limited to placeholders; no real credentials are included.
- [ ] Review policy text, publish an operator contact channel, and complete the production release checklist after provider setup.
- [x] Run production build, typecheck, lint, and unit tests; all pass (14 unit tests).
- [ ] Add and run E2E flows when QA resumes.

## Decisions still open in the PRD

- Export format for notes if export is included in the MVP.
- Whether to include first-note confetti/sparkle in the MVP.
