# Production launch guide

This guide records the production setup for Be Happy. Keep secrets in the hosting provider's encrypted environment settings, never in this repository.

## 1. Configure the production database

- Create or select the production Supabase project.
- Set `DATABASE_URL` to its pooled runtime connection string.
- Set `DIRECT_URL` to its direct connection string for Prisma migration tooling.
- URL-encode reserved characters in credentials.
- Review each Prisma 8 migration plan before applying it. Apply migrations only as an intentional production release step; never reset or drop the database.
- Run `pnpm prisma db verify` against the intended environment before release.

The current development database is separate from production. Do not copy development user data into production.

## 2. Configure Vercel environment variables

Set these for the production deployment:

- `DATABASE_URL`, `DIRECT_URL`
- `AUTH_SECRET` — generate a unique random value for production.
- `AUTH_URL` — canonical HTTPS origin of the production app.
- `MASTER_KEY` — a randomly generated 32-byte base64 key.
- `EMAIL_API_KEY`, `EMAIL_FROM` — Resend API key and verified sender.
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — only if Google sign-in is enabled.

Use separate secrets and database projects for preview and production environments. Restrict access to production project settings.

## 3. Configure external authentication and email

- Add the production origin to the Google OAuth consent/client configuration.
- Add the Auth.js callback URI `https://<production-host>/api/auth/callback/google` to the Google OAuth client.
- Verify the `EMAIL_FROM` sender/domain with Resend and use the matching API key.
- Keep `AUTH_URL` aligned with the public production origin so email links use HTTPS and the correct host.

## 4. Protect the encryption key

Back up the exact production `MASTER_KEY` in an approved secrets vault with access limited to the operators who need it. Keep a recovery copy separate from Vercel. Record who owns recovery and how access is granted. Do not rotate or replace the key without a tested rewrapping plan; the existing user DEKs depend on it. See [encryption key management](encryption-key-management.md).

## 5. Review public-facing content

- Read the English and Indonesian privacy and terms pages and confirm they describe the actual deployment and its operator.
- Publish a working operator contact channel before inviting public users.
- Confirm account deletion, password reset, and verification email behavior in a safe release environment.
- Confirm that public signup is intended and rate limits are active.

The included policy text describes the current app implementation. It does not replace deployment-specific review or legal advice.

## 6. Release checklist

- [ ] Production environment variables are present and scoped correctly.
- [ ] Production Supabase schema matches the Prisma contract.
- [ ] Google OAuth and Resend configuration use production origins and credentials.
- [ ] Production `MASTER_KEY` recovery is documented and tested without exposing the key.
- [ ] English and Indonesian policy pages and operator contact details are reviewed.
- [ ] Production build, typecheck, lint, unit tests, and required E2E flows pass.
- [ ] Deployment URL, sign-up flow, verification email, note creation, and deletion are checked after release.
