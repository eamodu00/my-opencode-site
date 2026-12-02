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

Verified locally, without Supabase credentials:

- Landing page and all marketing sections render from the same components and
  sample journal the product uses.
- `/demo` loads, adds, edits, deletes and resets trades; metrics, charts,
  filters, views and CSV export work.
- `/journal` redirects unauthenticated visitors to
  `/login?next=%2Fjournal`.
- Every route renders in the built app, at desktop, tablet and mobile widths.

**Not yet verified:** account creation, email confirmation, login, password
recovery, and cloud persistence. They require a Supabase project, the migration
applied, and two test accounts. Until that is done, do not treat those flows as
working. The auth screens intentionally show an "accounts not connected" notice
when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are absent, and the submit
buttons are disabled.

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

R multiple and P&L are derived from the recorded prices on read, so they cannot
drift from the trade underneath them.

### Demo isolation

Demo trades are seeded with `generateDemoTrades()` and persisted in
`sessionStorage` under `edgelog.demo.trades.v1`. They never touch Supabase. The
demo and the personal journal share `JournalShell` but not a repository.

### Existing local records

Earlier versions stored trades in `localStorage` under `edgelog.trades.v1`. That
key is **not deleted, cleared or uploaded**. This build does not import it
automatically. An explicit migration flow is still to be built; until then the
old records stay exactly where they are.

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
  features/       shared journal shell, mode switch, skeleton
  hooks/          useJournal, usePageTitle, useInView, useAnimatedNumber, …
  lib/            tradeMath, chartScale, filters, seed, storage, csv,
                  format, utils, auth errors, Supabase client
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

Vercel-compatible. `vercel.json` rewrites unknown paths to `index.html` so
client-side routes survive a refresh. Add the two `VITE_SUPABASE_*` variables to
the Vercel project and to the Supabase redirect allow-list. See
[`docs/supabase-setup.md`](docs/supabase-setup.md).

## Legal pages

`/privacy` and `/terms` are template copy written to match the current build.
They are not legal advice and should be reviewed before commercial use.
