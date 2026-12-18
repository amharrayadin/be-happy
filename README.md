# Be Happy

Be Happy is a private weekly journal for small positive moments. It supports English and Indonesian, light/dark/system themes, encrypted notes, and WITA ISO-week calendars.

## Requirements

- Node.js 20.9 or newer
- pnpm 12
- Supabase Postgres (pooled runtime URL and direct migration URL)

## Local setup

1. Install dependencies with `pnpm install`.
2. Copy `.env.example` to `.env.local` and fill the values described below.
3. Emit contract types with `pnpm prisma contract emit`.
4. Start the app with `pnpm dev` and open `http://localhost:3000/en`.

Use the pooled Supabase URL for `DATABASE_URL` and the direct connection URL for `DIRECT_URL`. Keep credentials URL-encoded when they contain reserved characters. Never commit `.env.local` or share its contents.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Pooled PostgreSQL connection used by the app at runtime. |
| `DIRECT_URL` | Direct PostgreSQL connection used by Prisma migration tooling. |
| `AUTH_SECRET` | Auth.js session and authentication secret. |
| `AUTH_URL` | Canonical app origin, such as the local development URL. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional Google OAuth credentials. |
| `MASTER_KEY` | Base64 encoded 32-byte key used to wrap per-user data keys. |
| `EMAIL_API_KEY`, `EMAIL_FROM` | Resend credentials and verified sender for verification/reset emails. |

Generate `AUTH_SECRET` with a secure random generator. Generate `MASTER_KEY` with `openssl rand -base64 32`. Store production secrets in Vercel project settings. Back up `MASTER_KEY` securely; losing or replacing it without a rotation plan makes existing notes unreadable. See [encryption key management](docs/encryption-key-management.md) and the [production launch guide](docs/production-launch.md).

## Database workflow

The source contract is `src/prisma/contract.prisma`. After a contract change, review the generated Prisma 8 migration plan before applying it. Never reset or drop a hosted database. The development Supabase database is already configured for this project; do not apply migrations to production without an explicit release decision.

Useful commands:

```bash
pnpm prisma contract emit
pnpm prisma migration plan
pnpm prisma db verify
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## Product routes

- `/[locale]` — public landing page (`en` or `id`)
- `/[locale]/signup`, `/[locale]/login` — account creation and sign-in
- `/[locale]/home`, `/[locale]/notes`, `/[locale]/calendar` — private journal
- `/[locale]/profile` — account preferences and deletion
- `/[locale]/privacy`, `/[locale]/terms` — public policy pages

## Deployment

Deploy through Vercel with the production environment variables configured before building. Configure the production Google OAuth callback URL and verified Resend sender when those services are enabled. Follow [the production launch guide](docs/production-launch.md) for release preparation and key handling.
