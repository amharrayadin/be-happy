# PRD: Be Happy

**Version:** 0.1 (MVP)
**Last updated:** 2026-12-18
**Owner:** Ray

---

## 1. Overview

Be Happy is a personal, web-based journal for recording happy things, one week at a time. Users write any number of short "happy notes" each week. Each week shows a badge with the count of notes, so users can see at a glance which weeks they felt grateful and how many good moments they captured across the year.

**Core idea:** Small, frequent positive notes, organized by ISO week, private by default (encrypted at rest).

---

## 2. Goals and Non-Goals

### Goals (MVP)
- Users can sign up and log in with email/password or Google.
- Users can create, edit, and delete unlimited happy notes.
- Each week shows a badge with the number of notes written that week.
- Users can view their notes in daily, weekly, and monthly calendar views.
- Users can browse all years (no year limit).
- Notes are encrypted at rest. Plaintext never touches the database.
- Home page reminds users to write when the current week has no notes, and shows a summary when it does.
- Responsive UI (mobile, tablet, desktop).
- Pastel, interactive design.
- English and Indonesian UI.
- Light and dark theme.

### Non-Goals (MVP)
- Sharing notes with other users.
- Photos or attachments.
- Mobile native apps.
- Push notifications or email reminders.
- End-to-end encryption where even the server cannot read notes (see Section 7).
- AI-generated summaries or suggestions.

---

## 3. Target Users

- Individuals who want a gentle, positive daily or weekly habit.
- Initial audit: the developer and a few friends. The product is publicly sign-up enabled from day one.

---

## 4. User Stories

### Authentication
- As a visitor, I can sign up with email and password.
- As a visitor, I can sign up or log in with Google.
- As a user, I can log out.
- As a user, I can reset my password if I forget it.
- As a user, I stay logged in across visits until I log out or the session expires.

### Notes
- As a user, I can add a happy note with text, emoji, and optional tags.
- As a user, I can see the date and time each note was written.
- As a user, I can edit a note I wrote.
- As a user, I can delete a note I wrote (with a confirmation step).
- As a user, I can write as many notes as I want in the same week.

### Weekly Badge
- As a user, each week shows a badge with the number of notes I wrote that week.
- As a user, a week with zero notes shows no badge (or an empty state).
- As a user, I can tap a badge to open that week's notes.

### Calendar Views
- As a user, I can switch between **Daily**, **Weekly**, and **Monthly** views.
- As a user, in Daily view I see all notes from a selected day.
- As a user, in Weekly view I see the notes for an ISO week, grouped by day.
- As a user, in Monthly view I see a calendar grid. Each day shows a marker or count, and I can open any day.
- As a user, I can move between days, weeks, months, and years.

### Home Page
- As a user with no notes this week, I see a reminder such as: "Still there? You haven't written any happy notes this week." (Tone is gentle, not pushy.)
- As a user with notes this week, I see a summary such as: "3 happy things this week." and a quick add button.

### Profile
- As a user, I can view and edit my display name.
- As a user, I can change my password (email/password accounts only).
- As a user, I can change language (EN/ID) and theme (light/dark).
- As a user, I can delete my account and all my data.

### Account Data
- As a user, I can export my notes (decrypted) as a file. *(Optional for MVP. Strongly recommended, since it is the only way to back up encrypted data.)*

---

## 5. Functional Requirements

### 5.1 Authentication
- Email/password signup and login.
- Google OAuth login and signup (free via Google Cloud OAuth client).
- Passwords hashed with a strong algorithm (argon2id or bcrypt).
- Password reset via email link with expiring token.
- Email verification on signup (recommended for public signup to reduce spam accounts).
- Session handling via Auth.js (NextAuth) with the Prisma adapter.
- Protected routes redirect unauthenticated users to login.

### 5.2 Notes
- **Content:** Text up to 1,000 characters. Emoji supported (Unicode).
- **Tags:** Optional, up to 10 per note, each up to 30 characters. Stored encrypted.
- **Timestamps:** Store the time the note was written, displayed in the user's local time (WITA, Asia/Makassar).
- **Edit:** Changes content and tags. The original timestamp is kept. An "edited" indicator is shown with the edit time.
- **Delete:** Hard delete with confirmation dialog.
- **No limit** on the number of notes per week or per day.

### 5.3 Week Definition
- Weeks follow **ISO 8601** week numbering (Monday to Sunday).
- All week calculations use timezone **Asia/Makassar (UTC+08:00)**.
- Each note stores its ISO week year and ISO week number, calculated at write time in WITA.
- **Edge case:** ISO week-year can differ from the calendar year near 1 January and 31 December. Example: 2026 has ISO week 53 (28 Dec 2026 to 3 Jan 2027). The app must display the ISO week year, not the calendar year, when showing week labels.

### 5.4 Weekly Badge
- Badge shows the count of notes for the week (e.g., "5").
- Badge is derived from data, not stored separately, so it stays correct after edits and deletes.
- Badge appears on the Weekly view and in the year overview grid.
- Week with notes: colored badge. Week with zero notes: neutral/empty state.

### 5.5 Calendar Views
- **Daily:** List of notes for one day, newest first (or by time, configurable later).
- **Weekly:** Seven day columns or sections (Mon to Sun) with notes.
- **Monthly:** Standard calendar grid. Each day shows a count or small marker. Tapping opens Daily view.
- **Year overview (within Monthly or as separate screen):** Grid of 52 or 53 week cells, each with its badge.
- Navigation: previous/next, "today" button, and year picker (all years available).

### 5.6 Home Page
- Determines whether the current ISO week (WITA) has at least one note.
- **0 notes:** Gentle reminder message and an add button.
- **1+ notes:** Summary text (e.g., "3 happy things this week.") with a preview of the latest note and an add button.
- Messages are localized (EN/ID).

### 5.7 Profile and Settings
- Display name, password change, language, theme, delete account.
- Language and theme are saved to the user's profile and applied on every device.

### 5.8 Internationalization (i18n)
- Supported languages: English (`en`) and Indonesian (`id`).
- All UI text comes from translation files. No hardcoded strings.
- Dates, times, and numbers formatted per locale.

### 5.9 Theme
- Light and dark mode.
- Default follows system preference. User can override in profile.
- Pastel palette in light mode. Softer, muted pastels in dark mode (not pure black backgrounds).

---

## 6. Design and UX

### Visual direction
- Pastel color palette: soft pink, mint, lavender, peach, butter yellow.
- Rounded corners, soft shadows, friendly typography.
- Interactive touches: badge pop-in animation, gentle hover and tap feedback, smooth view transitions, confetti or sparkle on adding the first note of the week (subtle, can be disabled with reduced-motion preference).

### Responsive
- Mobile-first layout.
- Breakpoints: mobile (<640px), tablet (640–1024px), desktop (>1024px).
- Calendar grid collapses to a list on small screens.
- Touch targets at least 44×44px.
- Respect `prefers-reduced-motion`.

### Accessibility
- WCAG AA contrast in both themes (pastels need care; check text contrast).
- Keyboard navigable calendar and forms.
- Proper labels, focus states, and ARIA where needed.

---

## 7. Security and Privacy

### 7.1 Encryption at rest (envelope encryption)
Goal: Notes are never stored as plaintext in the database. Each user has a unique encryption key.

**Approach:**
1. **Master key (KEK):** A 256-bit secret stored in Vercel environment variables (never in the database or repo).
2. **Per-user data key (DEK):** On signup, generate a random 256-bit key for the user.
3. **Wrapped DEK:** Encrypt the DEK with the master key (AES-256-GCM) and store only the wrapped version in the `UserKey` table.
4. **Notes:** Encrypt note content and tags with the user's DEK (AES-256-GCM), with a unique random 12-byte IV per encryption. Store `ciphertext`, `iv`, and `authTag`.
5. **Decrypt:** Server loads the wrapped DEK, unwraps it with the master key, then decrypts notes. Decryption happens only on the server, in memory, and only for the logged-in user.

**Why this design:**
- Each user has a unique key (meets the requirement).
- Two-way encode/decode (AES-GCM).
- Database leak alone does not reveal notes.
- Master key can be rotated later by re-wrapping DEKs, without re-encrypting all notes.

**Limits:**
- The server can decrypt notes. This is needed for a web app that renders notes on the server. True end-to-end encryption would make password reset and Google-only accounts lose data if the user forgets their password.
- If the master key is lost, all notes are lost. Back it up securely.
- Metadata (user ID, ISO week, timestamps, note count) is not encrypted, so the badge and calendar work without decrypting everything.

**Future option:** Let users set a passphrase for an extra encryption layer, with a clear warning about data loss.

### 7.2 Other security
- HTTPS only (Vercel default).
- Passwords hashed with argon2id or bcrypt.
- CSRF protection (Auth.js handles this for auth routes; use same-origin checks for mutations).
- Rate limiting on login, signup, and password reset.
- Input validation with Zod on every API route and server action.
- Never log note content or decrypted data.
- Secrets only in environment variables.
- Row-level access: every query filters by the logged-in `userId`.

### 7.3 Privacy
- Privacy policy and terms page before public launch.
- Account deletion removes user, sessions, keys, and all notes.
- No third-party analytics that receive note content.

---

## 8. Data Model (Prisma, summary)

```
User
  id, email (unique), name, passwordHash (nullable for Google-only),
  image, emailVerified, locale ("en" | "id"), theme ("system" | "light" | "dark"),
  createdAt, updatedAt

Account, Session, VerificationToken   (Auth.js tables)

UserKey
  id, userId (unique), wrappedDek, kekVersion, createdAt

Note
  id, userId (indexed),
  isoYear (int), isoWeek (int),          -- indexed with userId
  happenedAt (timestamptz),              -- when written (UTC stored, shown in WITA)
  contentCiphertext, contentIv, contentAuthTag,
  tagsCiphertext, tagsIv, tagsAuthTag,   -- tags encrypted as JSON array
  editedAt (nullable),
  createdAt, updatedAt
```

**Indexes:** `Note(userId, isoYear, isoWeek)`, `Note(userId, happenedAt)`.

**Notes:**
- Badge count = `COUNT(*)` of notes for `(userId, isoYear, isoWeek)`. No plaintext needed.
- Daily view uses `happenedAt` converted to WITA date range.
- Tag filtering (if added later) happens after decryption, not in SQL.

---

## 9. Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Pages, server components, server actions or API routes |
| Styling | Tailwind CSS | Custom pastel theme tokens, dark mode via class strategy |
| UI components | shadcn/ui (optional) | Built on Radix; accessible, easy to theme |
| Animation | Framer Motion (optional) | For badge and transitions |
| i18n | next-intl | EN and ID |
| Theme | next-themes | Light/dark/system |
| Auth | Auth.js (NextAuth) | Email/password (Credentials) + Google (OAuth) + Prisma adapter |
| ORM | Prisma | Schema, migrations, type-safe queries |
| Database | Supabase Postgres | Use pooled URL for app, direct URL for migrations |
| Validation | Zod | Forms and API input |
| Email | Resend (free tier) or Supabase email | For verification and password reset |
| Hosting | Vercel | Env vars for master key and secrets |
| Dates | date-fns + date-fns-tz | ISO week and WITA handling |
| Testing | Vitest (unit), Playwright (E2E) | Critical: encryption and week logic |

---

## 10. Pages and Routes

| Route | Purpose | Auth |
|---|---|---|
| `/` | Landing page (or redirect to home if logged in) | Public |
| `/login` | Email/password and Google login | Public |
| `/signup` | Create account | Public |
| `/forgot-password`, `/reset-password` | Password reset | Public |
| `/home` | Weekly reminder or summary, quick add | Protected |
| `/notes/new` | Add note (or modal from home) | Protected |
| `/calendar` | Daily, Weekly, Monthly views, year overview | Protected |
| `/calendar/[year]/week/[week]` | Weekly view | Protected |
| `/calendar/[date]` | Daily view (YYYY-MM-DD) | Protected |
| `/profile` | Name, password, language, theme, delete account | Protected |
| `/privacy`, `/terms` | Legal pages | Public |

---

## 11. Success Metrics (MVP)

- User can sign up, add a note, and see the badge update within 2 seconds.
- Zero plaintext note content in database (verified by inspecting rows).
- Lighthouse mobile score above 90 for performance and accessibility.
- Core flows pass E2E tests in both themes and both languages.
- Developer and friends use it at least 3 times per week for 4 weeks.

---

## 12. Edge Cases

- **Timezone change:** Notes keep their stored week. Week assignment uses WITA at write time, so travel does not move old notes.
- **Week 53 years:** Handled by ISO week-year logic.
- **Note written at 23:59 WITA on Sunday:** Belongs to that ISO week. Test explicitly.
- **Google account with same email as existing email account:** Link accounts or show a clear message. Decide before launch.
- **Deleted account:** All data removed. Recovery is not possible.
- **Lost master key:** All notes unrecoverable. Document in ops runbook.
- **Very long emoji sequences:** Count characters with grapheme-aware logic.

---

## 13. Milestones

1. **Foundation:** Next.js, Tailwind, theme tokens, i18n setup, Prisma + Supabase connection.
2. **Auth:** Email/password, Google, sessions, password reset, protected routes.
3. **Encryption module:** Key generation, wrapping, encrypt/decrypt, unit tests.
4. **Notes CRUD:** Create, edit, delete, ISO week assignment, WITA handling.
5. **Badge and calendar:** Weekly badge, daily, weekly, monthly, year overview.
6. **Home page:** Reminder and summary logic.
7. **Profile and settings:** Name, password, language, theme, delete account.
8. **Polish:** Animations, responsive pass, accessibility, dark mode check.
9. **Launch prep:** Privacy and terms pages, env setup on Vercel, backup of master key.

---

## 14. Open Items (decide before build)

- Exact pastel palette (hex values).
- Confetti/sparkle: include in MVP or later?
- Export format for notes (JSON, Markdown, or PDF) if export is included.
- Email provider for verification and reset.
- Whether to require email verification at signup (recommended: yes).
- Account linking behavior when Google email matches an email account.
