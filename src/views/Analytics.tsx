import { useMemo } from 'react'
import { BookOpen, Plus, RotateCcw, SlidersHorizontal } from 'lucide-react'
import type {
  Metrics,
  Period,
  SetupStats,
  TradeFilters,
  TradeWithMetrics,
} from '../types'
import type { JournalMode } from '../data/trades/types'
import {
  computeDayStats,
  computeMonthlyStats,
  computeSessionStats,
} from '../lib/tradeMath'
import { formatPercent, formatR } from '../lib/format'
import { PageHeader } from '../components/ui/PageHeader'
import { ChartCard } from '../components/ui/ChartCard'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { PeriodControls } from '../components/dashboard/PeriodControls'
import { EquityCurve } from '../components/charts/EquityCurve'
import { BarChart } from '../components/charts/BarChart'
import { DistributionChart } from '../components/charts/DistributionChart'
import { SessionBars } from '../components/charts/SessionBars'
import { SetupTable } from '../components/analytics/SetupTable'
import { RiskProfile } from '../components/analytics/RiskProfile'

interface AnalyticsProps {
  trades: TradeWithMetrics[]
  allTrades: TradeWithMetrics[]
  metrics: Metrics
  setups: SetupStats[]
  filters: TradeFilters
  onPeriodChange: (period: Period) => void
  onAdd: () => void
  onClearFilters: () => void
  onRestoreDemo?: () => void
  mode?: JournalMode
}

export function Analytics({
  trades,
  allTrades,
  metrics,
  setups,
  filters,
  onPeriodChange,
  onAdd,
  onClearFilters,
  onRestoreDemo,
  mode = 'journal',
}: AnalyticsProps) {
  const sessions = useMemo(() => computeSessionStats(trades), [trades])
  const monthly = useMemo(() => computeMonthlyStats(trades, 6), [trades])
  const weekdays = useMemo(() => computeDayStats(trades), [trades])

  const actions = (
    <PeriodControls
      filters={filters}
      onPeriodChange={onPeriodChange}
      onClearFilters={onClearFilters}
    />
  )

  if (allTrades.length === 0) {
    return (
      <div>
        <PageHeader
          eyebrow="Performance"
          title="Analytics"
          description="Where your edge comes from — and where it leaks. Every figure is derived from the trade log."
          actions={actions}
        />
        <Card className="mt-6">
          <EmptyState
            icon={<BookOpen className="h-5 w-5" />}
            title="Nothing to analyse yet"
            description={
              mode === 'demo'
                ? 'The demo journal is empty. Restore the sample set to see how performance breaks down by setup, session, weekday and R distribution.'
                : 'Log a few trades and this page will break down your performance by setup, session, weekday and R distribution.'
            }
            action={
              <>
                <Button variant="primary" onClick={onAdd}>
                  <Plus className="h-3.5 w-3.5" />
                  Log a trade
                </Button>
                {onRestoreDemo ? (
                  <Button onClick={onRestoreDemo}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restore demo data
                  </Button>
                ) : null}
              </>
            }
          />
        </Card>
      </div>
    )
  }

  if (trades.length === 0) {
    return (
      <div>
        <PageHeader
          eyebrow="Performance"
          title="Analytics"
          description="Where your edge comes from — and where it leaks. Every figure is derived from the trade log."
          actions={actions}
        />
        <Card className="mt-6">
          <EmptyState
            icon={<SlidersHorizontal className="h-5 w-5" />}
            title="No trades in this view"
            description="Nothing matches the current filters. Reset the filters or widen the period to build a complete picture."
            action={
              <Button variant="primary" onClick={onClearFilters}>
                Reset filters
              </Button>
            }
          />
        </Card>
      </div>
    )
  }

  const monthlyData = monthly.map((month) => ({
    label: month.label,
    value: month.netR,
    meta: `${month.trades} ${month.trades === 1 ? 'trade' : 'trades'}`,
  }))

  const weekdayData = weekdays.map((day) => ({
    label: day.label,
    value: day.netR,
    meta: `${day.trades} trades · ${formatPercent(day.winRate, 0)} win rate`,
  }))

  return (
    <div>
      <PageHeader
        eyebrow="Performance"
        title="Analytics"
        description="Where your edge comes from — and where it leaks. Every figure is derived from the trade log."
        actions={actions}
      />

      <section className="mt-6" aria-label="Equity curve">
        <ChartCard
          title="Equity curve"
          subtitle={`Cumulative R across ${metrics.total} trades · ${formatR(metrics.avgR)} average per trade`}
          action={
            <Badge tone={metrics.netR >= 0 ? 'positive' : 'negative'} dot>
              {formatR(metrics.netR)}
            </Badge>
          }
          bodyClassName="pt-1"
        >
          <EquityCurve trades={trades} height={330} />
        </ChartCard>
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-2" aria-label="Monthly and distribution performance">
        <ChartCard
          title="Monthly net R"
          subtitle="Calendar-month performance"
          action={
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-fog-500">
              {monthly.length} {monthly.length === 1 ? 'month' : 'months'}
            </span>
          }
          bodyClassName="pt-1"
        >
          <BarChart
            data={monthlyData}
            height={214}
            valueFormatter={(value) => formatR(value)}
            ariaLabel="Net R by calendar month"
          />
        </ChartCard>

        <ChartCard
          title="R distribution"
          subtitle="Outcome clustering across closed trades"
          bodyClassName="pt-1"
        >
          <DistributionChart trades={trades} height={196} />
        </ChartCard>
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-2" aria-label="Session and weekday performance">
        <ChartCard
          title="Session edge"
          subtitle="Win rate and net R by session"
          bodyClassName="pt-2"
        >
          <SessionBars stats={sessions} />
        </ChartCard>

        <ChartCard
          title="Weekday edge"
          subtitle="Net R by day of the week"
          bodyClassName="pt-1"
        >
          <BarChart
            data={weekdayData}
            height={214}
            valueFormatter={(value) => formatR(value)}
            ariaLabel="Net R by weekday"
          />
        </ChartCard>
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-3" aria-label="Setup performance and risk profile">
        <Card className="flex flex-col xl:col-span-2">
          <div className="flex items-start justify-between gap-3 px-5 pt-[18px]">
            <div>
              <h2 className="text-[13.5px] font-medium tracking-[-0.01em] text-fog-100">
                Setup performance
              </h2>
              <p className="mt-0.5 text-[11px] text-fog-500">
                Every playbook, ranked by net R
              </p>
            </div>
            <Badge tone="muted">{setups.length} setups</Badge>
          </div>
          <div className="mt-2">
            <SetupTable setups={setups} />
          </div>
        </Card>

        <RiskProfile metrics={metrics} />
      </section>
    </div>
  )
}
