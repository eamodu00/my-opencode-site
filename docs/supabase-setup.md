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
`updated_at` trigger, and four RLS policies scoped to `auth.uid()`. It revokes
all access from `anon`, and strips Supabase's default `truncate`, `references`
and `trigger` grants from `authenticated`, so the public demo can never touch
real records and the app role has no path around RLS.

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

## 5. Verify the deployment

Run this in the SQL Editor:

```sql
select json_build_object(
  'rls_enabled', (select relrowsecurity from pg_class where oid = 'public.trades'::regclass),
  'policies', (select count(*) from pg_policies where schemaname = 'public' and tablename = 'trades'),
  'anon_grants', coalesce((select string_agg(privilege_type, ',') from information_schema.role_table_grants
    where table_schema = 'public' and table_name = 'trades' and grantee = 'anon'), 'none'),
  'authenticated_grants', (select string_agg(privilege_type, ',' order by privilege_type)
    from information_schema.role_table_grants
    where table_schema = 'public' and table_name = 'trades' and grantee = 'authenticated')
) as check;
```

Expected:

```json
{"rls_enabled": true, "policies": 4, "anon_grants": "none", "authenticated_grants": "DELETE,INSERT,SELECT,UPDATE"}
```

Then create two accounts and confirm that:

1. Each account only sees its own rows in `/journal`.
2. A signed-in user cannot `select`, `update`, or `delete` the other user's rows
   (RLS returns zero rows rather than an error).
3. Inserting a row for another user fails with
   `new row violates row-level security policy for table "trades"`.
4. A signed-out request to `public.trades` returns
   `permission denied for table trades`.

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
