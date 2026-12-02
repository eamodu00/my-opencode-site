import type { ReactNode } from 'react'
import { Download, Filter, ShieldCheck } from 'lucide-react'
import { cn } from '../../lib/utils'
import {
  formatMoney,
  formatPercent,
  formatPrice,
  formatR,
} from '../../lib/format'
import { tradesToCsv } from '../../lib/csv'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from './SectionHeading'
import { demoJournal } from './demoJournal'

const { trades, metrics, setups } = demoJournal

function Panel({
  className,
  children,
  glow = false,
}: {
  className?: string
  children: ReactNode
  glow?: boolean
}) {
  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-900/55 p-5 transition-[transform,border-color,background-color] duration-300 ease-out hover:-translate-y-[2px] hover:border-white/[0.13] hover:bg-ink-900/80 sm:p-6',
        className,
      )}
    >
      {glow ? (
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-52 w-52 rounded-full opacity-70 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: 'radial-gradient(circle, rgba(201,245,107,0.12), transparent 70%)' }}
        />
      ) : null}
      <div className="relative">{children}</div>
    </div>
  )
}

function PanelLabel({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-fog-500">
        {children}
      </span>
    </div>
  )
}

const SAMPLE_TRADE = trades[0]
const SAMPLE_CSV = tradesToCsv(trades.slice(0, 2)).split('\r\n')

export function FeatureGrid() {
  return (
    <section className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <SectionHeading
          index="02"
          eyebrow="The system"
          title={
            <>
              Every number traces back
              <br className="hidden sm:block" /> to a price.
            </>
          }
          description="EDGELOG does not store conclusions. It stores executions and derives the rest, so the journal cannot drift from the record underneath it."
        />

        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <Reveal className="sm:col-span-2 lg:col-span-7">
            <Panel glow className="h-full">
              <PanelLabel>The calculation</PanelLabel>
              <h3 className="mt-4 font-display text-[24px] leading-tight tracking-[-0.03em] text-fog-100 sm:text-[27px]">
                The math is the product.
              </h3>
              <p className="mt-3 max-w-[46ch] text-[13px] leading-relaxed text-fog-400">
                R normalises a 12-pip scalp and a 90-pip swing onto the same scale. That is what
                makes two setups, or two months, genuinely comparable.
              </p>

              <div className="mt-5 overflow-hidden rounded-xl border border-white/[0.07] bg-ink-950/70">
                <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2">
                  <span className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-fog-500">
                    Worked example
                  </span>
                  <span className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-fog-500">
                    Long · EUR/USD
                  </span>
                </div>
                <div className="space-y-2.5 px-4 py-4 font-mono text-[11px] leading-relaxed text-fog-300 sm:text-[11.5px]">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <span className="text-fog-500">risk</span>
                    <span className="tnum">|1.0850 − 1.0820| = 0.0030</span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <span className="text-fog-500">reward</span>
                    <span className="tnum">1.0910 − 1.0850 = 0.0060</span>
                  </div>
                  <div className="h-px bg-white/[0.06]" />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <span className="text-acid/80">R</span>
                    <span className="tnum text-acid">0.0060 ÷ 0.0030 = +2.00R</span>
                  </div>
                </div>
              </div>

              <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.1em] text-fog-500">
                Risk $200.00 → P&amp;L +$400.00 · same inputs, everywhere
              </p>
            </Panel>
          </Reveal>

          <Reveal delay={80} className="sm:col-span-2 lg:col-span-5">
            <Panel className="h-full">
              <PanelLabel>Playbook</PanelLabel>
              <h3 className="mt-4 font-display text-[21px] leading-tight tracking-[-0.03em] text-fog-100">
                Which setups survive the record?
              </h3>

              <div className="mt-4 divide-y divide-white/[0.05]">
                {setups.slice(0, 4).map((setup) => (
                  <div key={setup.setup} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-[11.5px] text-fog-200">{setup.setup}</p>
                      <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.08em] text-fog-500">
                        {setup.trades} trades · {formatPercent(setup.winRate, 0)} win
                      </p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 font-mono text-[12px] tnum',
                        setup.netR >= 0 ? 'text-mint' : 'text-coral',
                      )}
                    >
                      {formatR(setup.netR, 1)}
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-3 font-mono text-[8.5px] uppercase tracking-[0.1em] text-fog-600">
                From {trades.length} sample executions
              </p>
            </Panel>
          </Reveal>

          <Reveal delay={40} className="lg:col-span-4">
            <Panel className="h-full">
              <PanelLabel icon={<Filter className="h-3 w-3 text-fog-500" />}>Filters</PanelLabel>
              <h3 className="mt-4 font-display text-[19px] leading-tight tracking-[-0.02em] text-fog-100">
                Questions, not queries.
              </h3>
              <p className="mt-2.5 text-[12.5px] leading-relaxed text-fog-400">
                Combine period, direction, session, setup, result and free-text search. The
                dashboard follows the answer.
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {['This quarter', 'London', 'Breakout', 'Long', 'Wins'].map((chip, index) => (
                  <span
                    key={chip}
                    className={cn(
                      'rounded-full border px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.08em]',
                      index === 0
                        ? 'border-acid/25 bg-acid/[0.08] text-acid'
                        : 'border-white/[0.08] bg-white/[0.02] text-fog-400',
                    )}
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </Panel>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-4">
            <Panel className="h-full">
              <PanelLabel icon={<ShieldCheck className="h-3 w-3 text-fog-500" />}>
                Risk profile
              </PanelLabel>
              <h3 className="mt-4 font-display text-[19px] leading-tight tracking-[-0.02em] text-fog-100">
                Risk is a fixed input.
              </h3>

              <dl className="mt-4 space-y-2.5">
                {[
                  ['Average risk', formatMoney(metrics.avgRisk)],
                  ['Max drawdown', formatR(-metrics.maxDrawdownR)],
                  ['Best trade', formatR(metrics.bestR)],
                  ['Worst trade', formatR(metrics.worstR)],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-3">
                    <dt className="font-mono text-[9px] uppercase tracking-[0.1em] text-fog-500">
                      {label}
                    </dt>
                    <dd className="font-mono text-[11.5px] text-fog-200 tnum">{value}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
          </Reveal>

          <Reveal delay={160} className="lg:col-span-4">
            <Panel className="h-full">
              <PanelLabel icon={<Download className="h-3 w-3 text-fog-500" />}>Export</PanelLabel>
              <h3 className="mt-4 font-display text-[19px] leading-tight tracking-[-0.02em] text-fog-100">
                Portable by default.
              </h3>
              <p className="mt-2.5 text-[12.5px] leading-relaxed text-fog-400">
                The trade log exports as CSV — the same columns the journal reads.
              </p>

              <div className="mt-4 overflow-hidden rounded-lg border border-white/[0.07] bg-ink-950/70 px-3 py-2.5">
                <pre className="overflow-x-auto font-mono text-[8.5px] leading-[1.7] text-fog-500">
                  <code>{SAMPLE_CSV.join('\n')}</code>
                </pre>
              </div>

              <p className="mt-2.5 font-mono text-[8.5px] uppercase tracking-[0.08em] text-fog-600">
                {SAMPLE_TRADE ? `${formatPrice(SAMPLE_TRADE.entry, SAMPLE_TRADE.pair)} entry · ${formatR(SAMPLE_TRADE.rMultiple)}` : null}
              </p>
            </Panel>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
