# Supabase setup

EDGELOG needs Supabase for accounts and for the personal journal. The landing
page and `/demo` run with no configuration, so you can review the design before
creating a project.

## 1. Create the project

1. Create a project at [supabase.com](https://supabase.com) and wait for it to
   finish provisioning.
2. Open **Project Settings → API** and copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon / public** key → `VITE_SUPABASE_ANON_KEY`

Never copy the `service_role` key into this app. Every `VITE_*` variable is
embedded in the browser bundle.

## 2. Local environment

```bash
cp .env.example .env.local
```

Fill in both values, then restart the dev server. `.env.local` is git-ignored.

## 3. Apply the database migration

Either paste
[`supabase/migrations/20261201000000_create_trades.sql`](../supabase/migrations/20261201000000_create_trades.sql)
into the dashboard **SQL Editor** and run it, or use the CLI:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

The migration creates `public.trades`, an index on `(user_id, traded_at)`, an
`updated_at` trigger, and four RLS policies scoped to `auth.uid()`. It also
revokes all access from `anon` so the public demo can never touch real records.

## 4. Auth settings

In **Authentication**:

| Setting | Value |
| --- | --- |
| Email provider | Enabled |
| Confirm email | **On** (matches the app's `/verify-email` flow) |
| Minimum password length | 8 or more |
| Leaked password protection | Recommended |

In **Authentication → URL Configuration**:

- **Site URL**: `http://localhost:5173` for development, your production origin
  in production.
- **Redirect URLs** (one per line):
  - `http://localhost:5173/**`
  - `https://<your-vercel-domain>/**`
  - `https://*-<team>.vercel.app/**` if you want preview deployments to work

The app requests these redirect targets:

| Flow | Redirect |
| --- | --- |
| Signup confirmation | `/verify-email` |
| Password recovery | `/reset-password` |

Both flows use the PKCE auth flow, and the confirmation/recovery link must be
opened in the browser that started the request. Opening it elsewhere cannot
complete the code exchange, so the app shows an expired-link state instead of
silently failing.

Email delivery uses Supabase's built-in SMTP, which is rate-limited and meant
for testing. Configure **custom SMTP** before inviting real users.

## 5. Verify isolation

Create two accounts and confirm that:

1. Each account only sees its own rows in `/journal`.
2. A signed-in user cannot `select`, `update`, or `delete` the other user's rows
   (RLS returns zero rows rather than an error).
3. A signed-out request to `public.trades` returns nothing.

## 6. Deploy

Vercel build settings:

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |

Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the Vercel project's
environment variables for Production and Preview, then add the resulting domain
to Supabase's redirect URLs. `vercel.json` already rewrites unknown paths to
`index.html` so client-side routes survive a refresh.
