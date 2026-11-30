# EDGELOG

A local-first Forex trading journal. Record executions, review the decisions
behind them, and read your edge from numbers that are calculated from the trade
log — never hardcoded.

Built with React 19, TypeScript, Vite and Tailwind CSS v4. No backend, no auth,
no broker connection: every trade lives in `localStorage` on the device.

## Run it

```bash
npm install
npm run dev
```

```bash
npm run build     # typecheck + production bundle
npm run preview   # serve the production build
```

The first launch seeds a realistic demo journal covering roughly the last three
months. Use **Reset demo data** in the sidebar to generate a fresh set, or start
logging your own trades immediately.

## What it does

- **Overview** — net R, win rate, average R and profit factor, equity curve,
  win/loss distribution, current streak, recent trades, setup leaderboard,
  R-distribution and session edge.
- **Trade log** — every execution with search, direction/session/setup/result
  filters, period controls, sortable columns, pagination and CSV export.
- **Analytics** — equity curve, monthly net R, R distribution, session and
  weekday edge, setup performance and a risk profile (drawdown, best/worst
  trade, average win/loss, profit factor).
- **Add / edit / delete** — a validated form that derives the R multiple and
  P&L live as you type. Press `N` anywhere outside a field to log a trade.
- **Persistence** — writes are versioned under `edgelog.trades.v1`; tabs stay in
  sync through the `storage` event.

## How the numbers are calculated

The R multiple is derived from the recorded prices, so it is the single source
of truth:

```text
risk   = |entry - stop|
reward = direction === 'long' ? exit - entry : entry - exit
R      = reward / risk
P&L    = R × riskAmount
```

From the enriched trades:

- **Win rate** = winning trades ÷ all trades (breakeven trades count in the
  denominator). A trade is a win above `+0.01R`, a loss below `-0.01R`, and a
  breakeven in between.
- **Net R** = sum of every R multiple.
- **Average R** = net R ÷ number of trades (expectancy per trade).
- **Profit factor** = gross winning R ÷ gross losing R.
- **Max drawdown** = largest peak-to-trough fall of the cumulative R curve,
  starting from zero.

Every figure on screen flows from these functions, so adding, editing or
deleting a trade recalculates the whole journal.

## Structure

```text
src/
  components/
    analytics/    SetupTable, RiskProfile
    charts/       EquityCurve, BarChart, Donut, SessionBars, DistributionChart
    dashboard/    StatCard, WinRatePanel, SetupLeaderboard, PeriodControls
    layout/       Sidebar, TopBar
    ui/           Button, Card, Badge, Field, Input, Select, Textarea,
                  Modal, ConfirmDialog, Toast, Segmented, PageHeader,
                  ChartCard, EmptyState, Logo
    TradeForm.tsx, TradeTable.tsx, FilterBar.tsx
  hooks/          useTrades, useElementWidth
  lib/            tradeMath, chartScale, filters, seed, storage, csv,
                  format, utils
  views/          Overview, TradeLog, Analytics
  App.tsx         shell, view/filter state, dialogs, shortcuts
  index.css       Tailwind theme tokens, base styles, animations
  types.ts        shared domain types
```

Calculation functions live in `src/lib/tradeMath.ts`; chart axis rounding lives
in `src/lib/chartScale.ts`; persistence lives in `src/lib/storage.ts`. Views
compose components and never duplicate business logic.

## Design notes

Near-black ink palette, acid-lime accent, mint for positive and coral for
negative outcomes. Inter for the interface, JetBrains Mono for numbers and
labels so figures stay aligned. Charts are hand-built SVG — no chart library —
which keeps the visual language consistent and the bundle small.
