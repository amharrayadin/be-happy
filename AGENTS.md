<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

# AGENTS.md: Be Happy

Instructions for AI coding agents working in this repository. Read this file fully before making changes. The product requirements are in `prd.md`. When this file and `prd.md` conflict, ask the developer before deciding.

---

## 1. Project summary

Be Happy is a responsive web app where users write unlimited short "happy notes" each week. Weeks use ISO 8601 numbering in timezone `Asia/Makassar` (WITA). Each week shows a badge with its note count. Notes are encrypted at rest with per-user keys. The UI supports English and Indonesian, and light and dark themes.

---

## 2. Tech stack (do not change without asking)

- **Framework:** Next.js (App Router) with TypeScript, strict mode on
- **Styling:** Tailwind CSS. Pastel theme tokens are defined in one place (see Section 6)
- **Auth:** Auth.js (NextAuth) with Credentials (email/password) and Google providers. The stock `@auth/prisma-adapter` targets Prisma Client's older API; use the project adapter over Prisma 8.
- **ORM:** Prisma 8 contracts with the PostgreSQL runtime (`@prisma/orm-postgres`)
- **Database:** Supabase Postgres
- **Validation:** Zod
- **i18n:** next-intl
- **Theme:** next-themes
- **Dates:** date-fns and date-fns-tz
- **Hosting:** Vercel
- **Tests:** Vitest (unit), Playwright (E2E)

Before using any Next.js API, check the version in `package.json` and read the matching docs in `node_modules/next/dist/docs/` (if present) or the official docs. Next.js APIs change between versions. Do not rely on memory.

---

## 3. Commands

```bash
pnpm install              # install dependencies
pnpm dev                  # start dev server
pnpm build                # production build (must pass before finishing a task)
pnpm lint                 # lint
pnpm typecheck            # tsc --noEmit (must pass)
pnpm test                 # Vitest unit tests
pnpm test:e2e             # Playwright E2E tests
pnpm prisma contract emit # regenerate contract artifacts after contract changes
pnpm prisma migration plan # plan a reviewed Prisma 8 migration
pnpm prisma db migrate    # apply an approved migration (local only unless explicitly approved)
pnpm prisma db verify     # verify database against the contract
```

Run `pnpm typecheck`, `pnpm lint`, and relevant tests before reporting a task as done.

---

## 4. Project structure

```
app/
  [locale]/          localized landing, auth, home, calendar, notes, and profile routes
  api/auth/          Auth.js route handler
  verify-email/      email verification route handler
  globals.css        centralized pastel and semantic theme tokens
proxy.ts             next-intl locale routing (Next.js 16 proxy convention)
components/
  ui/                generic UI primitives (buttons, dialogs, badges)
  auth/              localized authentication forms and layout
  notes/             note form, card, list, and delete confirmation
  theme/             app-wide system/light/dark theme controls
  notes/             note form, note card, note list
  calendar/          daily, weekly, monthly, year overview
  home/              home reminder and summary
lib/
  auth/              Auth.js config and session helpers
  crypto/            encryption module (ONLY place that encrypts or decrypts)
  week/              ISO week and WITA helpers
  validation/        Zod schemas
  notes/             note service functions (server-side)
messages/
  en.json
  id.json
src/prisma/
  contract.prisma      Prisma 8 contract source
  contract.json        generated; commit after `prisma contract emit`
  contract.d.ts        generated; commit after `prisma contract emit`
  db.ts                Prisma 8 PostgreSQL runtime singleton
src/i18n/
  routing.ts           supported locales and prefix policy
  request.ts           next-intl request config and message loading
  navigation.ts        locale-aware Link and navigation helpers
migrations/app/
tests/
  unit/
  e2e/
```

Keep server-only code out of client components. Use `import "server-only"` in files that must not reach the browser (`lib/crypto`, `src/prisma`, `lib/auth`).

---

## 5. Security rules (non-negotiable)

1. **Never store plaintext note content or tags in the database.** Only the encrypted fields in the `Note` model may hold note text.
2. **Only `lib/crypto/` encrypts or decrypts.** Do not write ad-hoc crypto code anywhere else. Do not add new algorithms without asking.
3. **Encryption uses AES-256-GCM** with a random 12-byte IV per encryption. Store `ciphertext`, `iv`, and `authTag`. Never reuse an IV.
4. **Per-user data keys (DEK) are wrapped** with the master key (KEK) from the `MASTER_KEY` environment variable before storage. Never store an unwrapped DEK.
5. **Never hardcode secrets.** Use environment variables. Add new variables to `.env.example` with placeholder values only.
6. **Never log note content, tags, decrypted data, or passwords.** This includes `console.log`, error messages, and analytics.
7. **Every note query must filter by the authenticated `userId`.** Get `userId` from the session on the server, never from client input.
8. **Validate all input with Zod** in every server action and API route before touching the database.
9. **Hash passwords with argon2id** (or bcrypt if argon2 is not available on Vercel). Never store or compare plaintext passwords.
10. **Do not run destructive DB commands** (`prisma migrate reset`, `DROP`, `TRUNCATE`) against any non-local database. Ask first.
11. **Do not commit `.env`** or any file containing real keys.
12. **Rate-limit authentication attempts persistently** for login, signup, and password reset. Hash bucket keys with a server secret; never store raw email or IP values in rate-limit keys.

---

## 6. UI and theme rules

- **Pastel palette:** Define all colors as CSS variables or Tailwind theme tokens in one file (`app/globals.css` or `tailwind.config`). Do not use raw hex values in components.
- **Light and dark themes:** Every new component must work in both. Use semantic tokens (`bg-surface`, `text-primary`, `accent-mint`), not fixed colors like `bg-pink-100`.
- **Contrast:** Text must meet WCAG AA contrast in both themes. Check pastel text on pastel backgrounds.
- **Responsive:** Build mobile first. Test at 375px, 768px, and 1280px widths.
- **Touch targets:** At least 44×44px.
- **Motion:** Animations must respect `prefers-reduced-motion`. Keep them short (under 400ms).
- **Interactive touches:** Badge pop-in, hover and tap feedback, view transitions. Keep them subtle.

---

## 7. i18n rules

- **No hardcoded user-facing strings** in components. Every visible string goes into `messages/en.json` and `messages/id.json`.
- Add both languages in the same change. Do not leave a key missing in one file.
- Keys are nested by feature, e.g., `home.reminder.empty`, `calendar.monthly.title`.
- Format dates, times, and numbers with the active locale. Show times in WITA.
- Indonesian copy should sound natural and warm, not literal translation.

---

## 8. Week and time rules

- All week logic lives in `lib/week/`. Do not reimplement ISO week math elsewhere.
- Week numbers use **ISO 8601** (Monday start, week 1 contains the first Thursday).
- All week and day calculations use timezone **`Asia/Makassar`**.
- Store `happenedAt` as UTC (`timestamptz`). Compute and store `isoYear` and `isoWeek` at write time in WITA.
- Display week labels with `isoYear`, not the calendar year. ISO week-year can differ from the calendar year near Dec 31 and Jan 1.
- Test these cases explicitly:
  - Sunday 23:59 WITA belongs to that ISO week
  - Monday 00:00 WITA starts a new week
  - Year boundaries (e.g., 2026 week 53 runs 28 Dec 2026 to 3 Jan 2027)

---

## 9. Data model rules

- The schema contract is `src/prisma/contract.prisma`. Emit `contract.json` and `contract.d.ts` with `pnpm prisma contract emit`; never hand-edit generated artifacts.
- Badge counts come from `COUNT(*)` on `(userId, isoYear, isoWeek)`. Do not add a separate counter column.
- Tags are stored as an encrypted JSON array. Do not add plaintext tag columns.
- Use reviewed Prisma 8 migration plans for schema changes.
- Do not update or migrate a non-local database without explicit authorization. Never reset or drop a database.
- Prisma 8 has no Next.js build plugin. The `prebuild` script emits contract artifacts for production builds; after contract edits during development, run `pnpm prisma contract emit`.

---

## 10. Feature rules (from the PRD)

- Notes: text up to 1,000 characters, emoji allowed, up to 10 tags per note (each up to 30 characters), no limit on notes per week or per day.
- Edit keeps the original `happenedAt`, sets `editedAt`, and shows an "edited" indicator.
- Delete is a hard delete with a confirmation dialog.
- Home page reminder: if the current WITA ISO week has zero notes, show a gentle reminder. If it has notes, show the count and a quick add button.
- Calendar views: Daily, Weekly, Monthly, plus a year overview of week badges. All years are navigable.
- Account deletion removes the user, sessions, keys, and all notes.

If a feature is not in `prd.md`, do not build it. Ask first.

---

## 11. Code conventions

- TypeScript strict mode. No `any` unless there is a comment explaining why.
- Prefer server components. Add `"use client"` only where interactivity requires it.
- Use server actions or route handlers for mutations. Validate with Zod first.
- Keep functions small and named by intent (e.g., `getNotesForWeek`, `encryptNoteContent`).
- Do not add dependencies without asking. Explain why if you propose one.
- This app uses Prisma 8 contract/runtime APIs, not `@prisma/client`. Do not introduce `schema.prisma` or the stock `@auth/prisma-adapter`.
- User-facing pages live under `app/[locale]`; use locale-aware navigation from `src/i18n/navigation.ts` for internal links.
- Note services are server-only. Note content and tags must pass through `lib/crypto/` before every database write and after every database read.
- Keep components under about 200 lines. Split when they grow.
- Comments explain *why*, not *what*.

---

## 12. Testing rules

- **Unit tests are required** for `lib/crypto/` (round-trip encrypt/decrypt, unique IVs, wrong key fails, tampered ciphertext fails) and `lib/week/` (all edge cases in Section 8).
- **E2E tests** cover: signup, login (email and Google mock), add note, edit, delete, badge count, home reminder states, language switch, theme switch.
- Run tests in both `en` and `id` for UI-facing changes.
- Never use real user data in tests. Use generated fixtures.

---

## 13. Git and workflow

- Work in small, focused commits. Use Conventional Commits: `feat:`, `fix:`, `chore:`, `test:`, `docs:`, `refactor:`.
- Create a branch per feature when possible (e.g., `feat/weekly-badge`).
- Before finishing a task, report:
  1. What changed (files and behavior)
  2. What was tested and the results
  3. Any open questions or assumptions
- If a task is ambiguous, ask one focused question instead of guessing on anything that affects data, security, or the schema.

---

## 14. Things to ask the developer before doing

- Adding a new dependency
- Changing the encryption design or key handling
- Changing the database schema beyond what the PRD describes
- Running migrations against a non-local database
- Adding features not in `prd.md`
- Changing the pastel palette or brand copy
- Deleting existing code or files that you did not create in this task

---

## 15. Environment variables

Expected in `.env.local` (local) and Vercel project settings (production). Values are never committed.

```
DATABASE_URL=           # Supabase pooled connection (app runtime)
DIRECT_URL=             # Supabase direct connection (migrations)
AUTH_SECRET=            # Auth.js secret
AUTH_URL=               # App base URL
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
MASTER_KEY=             # 32-byte base64 key for wrapping user DEKs. Back up securely.
EMAIL_API_KEY=          # Resend or chosen email provider
EMAIL_FROM=
```

Generate `MASTER_KEY` with: `openssl rand -base64 32`. Do not regenerate it in production without a key rotation plan, because existing user keys depend on it.

---

## 16. Definition of done

A task is done when:
- [ ] Feature matches `prd.md`
- [ ] Both `en` and `id` strings exist
- [ ] Works in light and dark theme
- [ ] Works on mobile (375px) and desktop (1280px)
- [ ] No plaintext note data written to the database or logs
- [ ] `pnpm typecheck`, `pnpm lint`, and `pnpm build` pass
- [ ] Relevant unit or E2E tests added or updated and passing
- [ ] Summary reported to the developer (Section 13)
