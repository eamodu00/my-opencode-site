# EDGELOG

A Forex trading journal built around R-multiples. Record executions, review the
decisions behind them, and read your edge from numbers calculated from the trade
log — never hardcoded.

The app runs in two isolated modes:

- **Demo** — a generated sample journal kept in `sessionStorage`. No account, no
  network writes. It resets when the tab closes.
- **My journal** — a real account backed by Supabase Auth and Postgres, with
  row-level security so each account can only reach its own trades.

Built with React 19, TypeScript, Vite, Tailwind CSS v4, React Router and
Supabase.

## Status

### Verified against a live Supabase project

The migration was applied to a project and these paths were exercised with two
throwaway accounts. Both accounts and their rows were deleted afterwards.

- Email/password sign-in through the app; the session survived a full reload.
- Cloud write: a trade saved from `/journal` landed in `public.trades` with
  `user_id = auth.uid()` and rendered again after a reload.
- Cloud edit and delete, with every metric recalculated.
- Isolation: account B's journal showed none of account A's rows.
- RLS denial: with A's token, inserting a row for B failed with
  `new row violates row-level security policy`; updating or deleting B's row
  returned zero rows.
- Anonymous access: `anon` gets `permission denied for table trades` on select
  and insert.
- Sign-out clears the session and returns to the landing page.
- Legacy import: 56 records from the old `localStorage` journal were imported in
  one confirmation, kept their original trade dates, and left the browser copy
  untouched. A second confirmation removed that copy; the account rows stayed.

### Not yet verified end-to-end

- The confirmation email link and the password-recovery email link. They need a
  real inbox; the app-side handlers and PKCE code exchange exist.
- Signup through the app form itself. Accounts were created already-confirmed in
  the dashboard so the isolation tests did not depend on email delivery.

### With no credentials

Landing page, `/demo` and every route still work without environment variables.
The demo journal was exercised end to end — add, edit, delete, reset, filters,
views and CSV export. The auth screens show an "accounts not connected" notice
and disable submission rather than pretending to authenticate.

## Run it

```bash
npm install
npm run dev
```

```bash
npm run build     # typecheck + production bundle
npm run preview   # serve the production build
```

The landing page and the demo work with no environment variables. For accounts,
follow [`docs/supabase-setup.md`](docs/supabase-setup.md):

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local` and add the project URL and anon key.
3. Apply `supabase/migrations/20261201000000_create_trades.sql`.
4. Turn email confirmation on and configure the redirect URLs.
5. Restart the dev server.

Never put a `service_role` key in a `VITE_*` variable. Those values are compiled
into the browser bundle.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/signup` | Create an account |
| `/login` | Sign in; honours `?next=` for the intended destination |
| `/forgot-password` | Request a recovery link |
| `/reset-password` | Set a new password from a recovery link |
| `/verify-email` | Confirmation state and resend |
| `/demo` | Sample journal, no account required |
| `/journal` | Personal journal, protected |
| `/privacy`, `/terms` | Clearly marked template legal copy |
| `*` | 404 |

## Data and security

`public.trades` stores one row per execution, owned by `auth.uid()`. Four RLS
policies cover select, insert, update and delete for `authenticated` only, and
`anon` has no table access. The browser uses the public anon key; security does
not depend on the client scoping its own queries.

Supabase's default privileges also grant `truncate`, `references` and `trigger`
to `authenticated`. The migration revokes those, so the role is left with plain
row-scoped DML and no path around RLS.

R multiple and P&L are derived from the recorded prices on read, so they cannot
drift from the trade underneath them.

### Demo isolation

Demo trades are seeded with `generateDemoTrades()` and persisted in
`sessionStorage` under `edgelog.demo.trades.v1`. They never touch Supabase. The
demo and the personal journal share `JournalShell` but not a repository.

### Existing local records

Earlier versions stored trades in `localStorage` under `edgelog.trades.v1`. That
copy is never read, uploaded or deleted silently.

When a signed-in account opens `/journal` and the key holds valid records, a
panel reports how many trades it found and their date range, and says plainly
that nothing has been uploaded. Importing needs a confirmation, writes every row
in one statement (so it is all-or-nothing), and leaves the browser copy in
place. Deleting that copy is a separate, explicit confirmation. If any stored
record fails validation, the panel stays hidden rather than importing part of
the journal.

The import is recorded per account, so signing into a different account still
offers the import while the copy exists.

## How the numbers are calculated

```text
risk   = |entry - stop|
reward = direction === 'long' ? exit - entry : entry - exit
R      = reward / risk
P&L    = R × riskAmount
```

From the enriched trades:

- **Win rate** = winning trades ÷ all trades. A trade is a win above `+0.01R`, a
  loss below `-0.01R`, and a breakeven in between.
- **Net R** = sum of every R multiple.
- **Average R** = net R ÷ number of trades (expectancy per trade).
- **Profit factor** = gross winning R ÷ gross losing R.
- **Max drawdown** = largest peak-to-trough fall of the cumulative R curve.

Every figure on screen flows from these functions, so adding, editing or
deleting a trade recalculates the whole journal.

## Structure

```text
src/
  app/            router, auth provider, protected route, scroll reset
  components/
    analytics/    SetupTable, RiskProfile
    charts/       EquityCurve, BarChart, Donut, SessionBars, DistributionChart
    dashboard/    StatCard, WinRatePanel, SetupLeaderboard, PeriodControls
    layout/       Sidebar, TopBar
    ui/           Button, Card, Badge, Field, Input, Select, Textarea,
                  Modal, ConfirmDialog, Toast, Segmented, PageHeader,
                  ChartCard, EmptyState, Logo, Reveal, Spinner, Skeleton
    TradeForm.tsx, TradeTable.tsx, FilterBar.tsx
  data/trades/    repository contract, demo and Supabase repositories
  features/       shared journal shell, mode switch, skeleton, legacy import
  hooks/          useJournal, usePageTitle, useInView, useAnimatedNumber, …
  lib/            tradeMath, chartScale, filters, seed, storage, csv,
                  format, utils, auth errors, legacy import, Supabase client
  pages/          landing, auth, demo, journal, legal, 404
  views/          Overview, TradeLog, Analytics
  index.css       Tailwind theme tokens, base styles, animations
  types.ts        shared domain types
```

Calculation functions live in `src/lib/tradeMath.ts`; chart axis rounding lives
in `src/lib/chartScale.ts`. Views compose components and never duplicate
business logic.

## Design notes

Near-black ink palette, acid-lime accent, mint for positive and coral for
negative outcomes. Space Grotesk for display type, Inter for the interface, and
IBM Plex Mono for figures, percentages and timestamps so numbers stay aligned.
Charts are hand-built SVG. Motion is CSS-only and disabled under
`prefers-reduced-motion`.

The landing page preview uses the real `EquityCurve`, `TradeTable`,
`DistributionChart`, `SessionBars`, `SetupTable` and `BarChart` components with
the sample journal, so it cannot show a state the product does not produce.

## Deployment

Live at **<https://my-opencode-site.vercel.app>**.

The project is connected to this repository, so pushes to `main` deploy to
production and other branches get preview URLs. `vercel.json` rewrites unknown
paths to `index.html` so client-side routes survive a refresh. The two
`VITE_SUPABASE_*` variables are set for production, preview and development in
the Vercel project, and the deployed domains are in the Supabase redirect
allow-list. See [`docs/supabase-setup.md`](docs/supabase-setup.md).

## Legal pages

`/privacy` and `/terms` are template copy written to match the current build.
They are not legal advice and should be reviewed before commercial use.
