import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'
import { formatPercent, formatProfitFactor, formatR } from '../../lib/format'
import { EquityCurve } from '../../components/charts/EquityCurve'
import { BarChart } from '../../components/charts/BarChart'
import { DistributionChart } from '../../components/charts/DistributionChart'
import { SessionBars } from '../../components/charts/SessionBars'
import { SetupTable } from '../../components/analytics/SetupTable'
import { TradeTable } from '../../components/TradeTable'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from './SectionHeading'
import { demoJournal } from './demoJournal'

const { trades, metrics, setups, sessions, months } = demoJournal

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'trades', label: 'Trade log' },
  { id: 'analytics', label: 'Analytics' },
] as const

type TabId = (typeof TABS)[number]['id']

function MiniStat({
  label,
  value,
  tone = 'neutral',
}: {
  label: string
  value: string
  tone?: 'neutral' | 'positive' | 'negative'
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.018] px-3.5 py-3">
      <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-fog-500">{label}</p>
      <p
        className={cn(
          'mt-1.5 font-mono text-[17px] leading-none tracking-[-0.02em] tnum',
          tone === 'positive' && 'text-mint',
          tone === 'negative' && 'text-coral',
          tone === 'neutral' && 'text-fog-100',
        )}
      >
        {value}
      </p>
    </div>
  )
}

export function ProductPreview() {
  const [tab, setTab] = useState<TabId>('overview')

  return (
    <section id="product" className="relative scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            index="01"
            eyebrow="Product"
            title={
              <>
                One record.
                <br />
                Three ways to read it.
              </>
            }
            description="Overview for the state of the account, the trade log for the decisions, Analytics for the pattern. Every view runs on the same filtered dataset and the same calculations."
          />
          <Reveal delay={120} className="shrink-0">
            <Link
              to="/demo"
              className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-fog-300 transition-colors hover:text-acid"
            >
              Open the demo journal
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
          </Reveal>
        </div>

        <Reveal delay={100} className="mt-10">
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-ink-900/70 shadow-float">
            <div className="flex flex-col gap-3 border-b border-white/[0.06] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-[6px] border border-acid/20 bg-acid/[0.07] font-display text-[10px] text-acid">
                  E
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-fog-400">
                  EDGELOG / Journal
                </span>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto">
                {TABS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    aria-pressed={tab === item.id}
                    className={cn(
                      'rounded-lg px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] transition-colors duration-200',
                      tab === item.id
                        ? 'bg-white/[0.07] text-fog-100'
                        : 'text-fog-500 hover:bg-white/[0.035] hover:text-fog-300',
                    )}
                  >
                    {item.label}
                  </button>
                ))}
                <span className="ml-2 hidden rounded-full border border-white/[0.07] px-2 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.12em] text-fog-500 sm:block">
                  Sample data
                </span>
              </div>
            </div>

            <div key={tab} className="animate-fade-in p-3 sm:p-4">
              {tab === 'overview' ? (
                <div className="grid gap-3 xl:grid-cols-[1.5fr_1fr]">
                  <div>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      <MiniStat label="Net R" value={formatR(metrics.netR)} tone="positive" />
                      <MiniStat label="Win rate" value={formatPercent(metrics.winRate, 1)} />
                      <MiniStat
                        label="Profit factor"
                        value={formatProfitFactor(metrics.profitFactor)}
                      />
                      <MiniStat label="Average R" value={formatR(metrics.avgR)} tone="positive" />
                    </div>
                    <div className="mt-3 rounded-xl border border-white/[0.06] bg-ink-950/40 px-1 pb-1 pt-3">
                      <div className="flex items-center justify-between px-3">
                        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fog-400">
                          Equity curve
                        </span>
                        <span className="font-mono text-[9px] text-fog-500">
                          {trades.length} trades
                        </span>
                      </div>
                      <EquityCurve trades={trades} height={212} />
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/[0.06] bg-ink-950/40 pt-3">
                    <div className="flex items-center justify-between px-3">
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fog-400">
                        R distribution
                      </span>
                      <span className="font-mono text-[9px] text-fog-500">outcomes</span>
                    </div>
                    <DistributionChart trades={trades} height={224} />
                  </div>
                </div>
              ) : null}

              {tab === 'trades' ? (
                <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-ink-950/40">
                  <div className="flex items-center justify-between border-b border-white/[0.05] px-4 py-2.5">
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fog-400">
                      Trade log · most recent
                    </span>
                    <span className="font-mono text-[9px] text-fog-500">
                      Sortable · filterable
                    </span>
                  </div>
                  <TradeTable trades={trades} pageSize={5} compact />
                </div>
              ) : null}

              {tab === 'analytics' ? (
                <div className="grid gap-3 xl:grid-cols-[1.25fr_1fr]">
                  <div className="rounded-xl border border-white/[0.06] bg-ink-950/40 pt-3">
                    <div className="flex items-center justify-between px-3">
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fog-400">
                        Net R by month
                      </span>
                      <span className="font-mono text-[9px] text-fog-500">R</span>
                    </div>
                    <BarChart
                      data={months.map((month) => ({
                        label: month.label,
                        value: month.netR,
                        meta: `${month.trades} trades`,
                      }))}
                      height={208}
                      ariaLabel="Net R by calendar month"
                    />
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-ink-950/40 pt-3">
                    <div className="flex items-center justify-between px-3">
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fog-400">
                        Session edge
                      </span>
                      <span className="font-mono text-[9px] text-fog-500">net R</span>
                    </div>
                    <div className="px-2 py-2">
                      <SessionBars stats={sessions} />
                    </div>
                  </div>
                  <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-ink-950/40 xl:col-span-2">
                    <div className="flex items-center justify-between border-b border-white/[0.05] px-4 py-2.5">
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fog-400">
                        Setup performance
                      </span>
                      <span className="font-mono text-[9px] text-fog-500">
                        {setups.length} setups
                      </span>
                    </div>
                    <SetupTable setups={setups} />
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </Reveal>

        <Reveal delay={60}>
          <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-fog-600">
            The actual interface, rendered with the sample journal · every figure computed from the
            trade records
          </p>
        </Reveal>
      </div>
    </section>
  )
}
