import { useMemo } from 'react'
import {
  Activity,
  ArrowRight,
  BookOpen,
  Gauge,
  Percent,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Target,
} from 'lucide-react'
import type {
  Metrics,
  Period,
  SetupStats,
  TradeFilters,
  TradeWithMetrics,
  View,
} from '../types'
import type { JournalMode } from '../data/trades/types'
import { computeSessionStats } from '../lib/tradeMath'
import {
  formatMoney,
  formatPercent,
  formatProfitFactor,
  formatR,
} from '../lib/format'
import { PageHeader } from '../components/ui/PageHeader'
import { StatCard } from '../components/dashboard/StatCard'
import { ChartCard } from '../components/ui/ChartCard'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { PeriodControls } from '../components/dashboard/PeriodControls'
import { EquityCurve } from '../components/charts/EquityCurve'
import { DistributionChart } from '../components/charts/DistributionChart'
import { SessionBars } from '../components/charts/SessionBars'
import { WinRatePanel } from '../components/dashboard/WinRatePanel'
import { SetupLeaderboard } from '../components/dashboard/SetupLeaderboard'
import { TradeTable } from '../components/TradeTable'

interface OverviewProps {
  trades: TradeWithMetrics[]
  allTrades: TradeWithMetrics[]
  metrics: Metrics
  setups: SetupStats[]
  filters: TradeFilters
  onPeriodChange: (period: Period) => void
  onNavigate: (view: View) => void
  onAdd: () => void
  onEdit: (trade: TradeWithMetrics) => void
  onDelete: (trade: TradeWithMetrics) => void
  onClearFilters: () => void
  onRestoreDemo?: () => void
  mode?: JournalMode
}

export function Overview({
  trades,
  allTrades,
  metrics,
  setups,
  filters,
  onPeriodChange,
  onNavigate,
  onAdd,
  onEdit,
  onDelete,
  onClearFilters,
  onRestoreDemo,
  mode = 'journal',
}: OverviewProps) {
  const sessions = useMemo(() => computeSessionStats(trades), [trades])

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
          eyebrow="Dashboard"
          title="Trading overview"
          description="A clear read on your edge. Every metric is calculated live from your recorded trades."
          actions={actions}
        />
        <Card className="mt-6">
          <EmptyState
            icon={<BookOpen className="h-5 w-5" />}
            title={mode === 'demo' ? 'The demo journal is empty' : 'Your journal is empty'}
            description={
              mode === 'demo'
                ? 'Every sample trade has been removed. Restore the demo set to keep exploring, or log a trade of your own.'
                : 'Log your first trade to start building an evidence-based picture of your edge.'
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
          eyebrow="Dashboard"
          title="Trading overview"
          description="A clear read on your edge. Every metric is calculated live from your recorded trades."
          actions={actions}
        />
        <Card className="mt-6">
          <EmptyState
            icon={<SlidersHorizontal className="h-5 w-5" />}
            title="No trades in this view"
            description="Nothing matches the current filters. Widen the period or reset the filters to see your performance."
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

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard"
        title="Trading overview"
        description="A clear read on your edge. Every metric is calculated live from your recorded trades."
        actions={actions}
      />

      <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key performance metrics">
        <StatCard
          label="Net R"
          value={formatR(metrics.netR)}
          tone={metrics.netR >= 0 ? 'positive' : 'negative'}
          icon={Activity}
          delay={1}
          sub={
            <>
              <span>{metrics.total} trades</span>
              <span className="text-fog-600">·</span>
              <span>{formatMoney(metrics.totalPnl)} P&L</span>
            </>
          }
        />
        <StatCard
          label="Win rate"
          value={formatPercent(metrics.winRate)}
          icon={Target}
          delay={2}
          sub={
            <>
              <span className="text-mint/90">{metrics.wins}W</span>
              <span className="text-fog-600">·</span>
              <span className="text-coral/90">{metrics.losses}L</span>
              {metrics.breakeven > 0 ? (
                <>
                  <span className="text-fog-600">·</span>
                  <span>{metrics.breakeven}BE</span>
                </>
              ) : null}
            </>
          }
        />
        <StatCard
          label="Average R"
          value={formatR(metrics.avgR)}
          tone={metrics.avgR >= 0 ? 'positive' : 'negative'}
          icon={Percent}
          delay={3}
          sub={
            <>
              <span>Expectancy per trade</span>
              <span className="text-fog-600">·</span>
              <span>best {formatR(metrics.bestR)}</span>
            </>
          }
        />
        <StatCard
          label="Profit factor"
          value={formatProfitFactor(metrics.profitFactor)}
          icon={Gauge}
          delay={4}
          sub={
            <>
              <span className="text-mint/90">{formatR(metrics.grossProfitR)}</span>
              <span className="text-fog-600">/</span>
              <span className="text-coral/90">{formatR(-metrics.grossLossR)}</span>
              <span className="text-fog-600">gross</span>
            </>
          }
        />
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-3" aria-label="Equity and win rate">
        <ChartCard
          className="xl:col-span-2"
          title="Equity curve"
          subtitle={`Cumulative R · ${trades.length} trades · ${formatMoney(metrics.totalPnl)} realised`}
          action={
            <Badge tone={metrics.netR >= 0 ? 'positive' : 'negative'} dot>
              {formatR(metrics.netR)}
            </Badge>
          }
          bodyClassName="pt-1"
        >
          <EquityCurve trades={trades} height={300} />
        </ChartCard>

        <WinRatePanel metrics={metrics} />
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-3" aria-label="Recent trades and setups">
        <Card className="flex flex-col xl:col-span-2">
          <div className="flex items-start justify-between gap-3 px-5 pt-[18px]">
            <div>
              <h2 className="text-[13.5px] font-medium tracking-[-0.01em] text-fog-100">
                Recent trades
              </h2>
              <p className="mt-0.5 text-[11px] text-fog-500">Latest journal activity</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('trades')}
              className="group inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-[10.5px] font-medium text-fog-400 transition-colors hover:text-acid"
            >
              View all
              <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>
          <div className="mt-1">
            <TradeTable
              trades={trades}
              compact
              pageSize={6}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        </Card>

        <SetupLeaderboard
          setups={setups}
          limit={5}
          onViewAll={() => onNavigate('analytics')}
        />
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-2" aria-label="Distribution and session performance">
        <ChartCard
          title="R distribution"
          subtitle="How your outcomes cluster"
          bodyClassName="pt-1"
        >
          <DistributionChart trades={trades} height={196} />
        </ChartCard>

        <ChartCard
          title="Session edge"
          subtitle="Win rate and net R by trading session"
          bodyClassName="pt-2"
        >
          <SessionBars stats={sessions} />
        </ChartCard>
      </section>
    </div>
  )
}
