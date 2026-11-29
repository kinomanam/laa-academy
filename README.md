# LAA Academy

Armenian marketing website. GitHub stores source, Vercel hosts the frontend and `/api/apply`, and Supabase stores applications.

## Layout
- `dist/`: static website and transparent brand asset.
- `api/apply.js`: validates submissions, checks origin and honeypot, and calls the protected database intake function.
- `supabase/migrations/`: database schema. Runtime credential hashes are provisioned separately.
- `tests/`: validation and persistence failure tests. Run `node --test tests/*.test.js` (Node 22+).

## Deployment
Import this repository into Vercel. Use the Other framework preset and `dist` output directory. Serverless functions remain in `api/` at repository root. No package installation or build step is required.

Set `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `LAA_APPLICATION_KEY` as server environment variables. Never commit credentials or put the intake key into browser JavaScript.

The database checks a SHA-256 hash of the intake key before accepting writes. The function only inserts validated applications; it cannot list, change, or delete records. Repeated request IDs are idempotent. A contact can submit at most three applications per hour. Direct table access is revoked from browser roles and RLS is enabled without public policies intentionally.

## Viewing requests
Open the LAA Academy project in Supabase, then Table Editor → `laa_applications`. Each row contains the name, contact, program, lesson format, test preference, consent timestamp, creation date, and follow-up status. Email notifications are not configured. Review requests in Supabase until the admin panel is built.

## Scope
Public website and application intake only. No student login or admin UI yet. The original ChatGPT Sites draft is a separate deployment and does not update from this repository.
