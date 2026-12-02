import { EquityCurve } from '../../components/charts/EquityCurve'
import { AnimatedNumber } from '../../components/ui/AnimatedNumber'
import { formatPercent, formatProfitFactor, formatR } from '../../lib/format'
import { cn } from '../../lib/utils'
import { demoJournal } from './demoJournal'

const { trades, metrics, setups, sessions, spanDays } = demoJournal

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-3 py-2.5">
      <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-fog-500">{label}</p>
      <p className="mt-1 font-mono text-[12px] text-fog-100 tnum">{value}</p>
    </div>
  )
}

/** Layered console built from the real charts and the real sample journal. */
export function HeroConsole() {
  const topSetups = setups.slice(0, 3)
  const maxSetupR = Math.max(...topSetups.map((setup) => Math.abs(setup.netR)), 1)
  const maxSessionR = Math.max(...sessions.map((session) => Math.abs(session.netR)), 1)

  return (
    <div className="relative">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-12 -top-24 bottom-0 -z-10 animate-breathe"
        style={{
          background:
            'radial-gradient(56% 44% at 62% 28%, rgba(201,245,107,0.11), transparent 72%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-40 select-none font-display text-[240px] font-medium leading-none text-white/[0.013] xl:-right-24 xl:text-[300px]"
      >
        R
      </div>

      <div className="relative z-10">
        {/* Main panel */}
        <div className="animate-fade-up relative rounded-2xl border border-white/[0.085] bg-ink-900/90 shadow-float backdrop-blur-md [animation-delay:220ms]">
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-[6px] border border-acid/20 bg-acid/[0.07] font-display text-[10px] text-acid">
                E
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-fog-400">
                Journal / Overview
              </span>
            </div>
            <span className="rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-fog-400">
              Sample data
            </span>
          </div>

          <div className="px-4 pt-3.5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-fog-500">
                  Net R
                </p>
                <p className="mt-1.5 font-mono text-[34px] leading-none tracking-[-0.05em] text-fog-100 tnum sm:text-[38px]">
                  <AnimatedNumber value={metrics.netR} format={formatR} duration={1200} />
                </p>
                <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-fog-500">
                  {trades.length} trades · {spanDays} days
                </p>
              </div>
              <div className="pb-1 text-right">
                <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-fog-500">
                  Win rate
                </p>
                <p className="mt-1.5 font-mono text-[16px] leading-none text-fog-100 tnum">
                  <AnimatedNumber
                    value={metrics.winRate}
                    format={(value) => formatPercent(value, 1)}
                    duration={1200}
                  />
                </p>
              </div>
            </div>

            <div className="mt-0.5">
              <EquityCurve trades={trades} height={146} />
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-white/[0.06] border-t border-white/[0.06]">
            <Stat label="Profit factor" value={formatProfitFactor(metrics.profitFactor)} />
            <Stat label="Average R" value={formatR(metrics.avgR)} />
            <Stat label="Max drawdown" value={formatR(-metrics.maxDrawdownR)} />
          </div>
        </div>

        {/* Secondary panels, deliberately offset below the main card */}
        <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:-mx-2 lg:-mx-5">
          <div className="animate-fade-up rounded-xl border border-white/[0.085] bg-ink-850/95 p-3.5 shadow-float [animation-delay:420ms] backdrop-blur-md">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-fog-500">
                Setup edge
              </p>
              <span className="font-mono text-[7.5px] uppercase tracking-[0.1em] text-fog-600">
                Net R
              </span>
            </div>
            <div className="mt-3 space-y-2.5">
              {topSetups.map((setup) => (
                <div key={setup.setup}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[10px] text-fog-200">{setup.setup}</span>
                    <span
                      className={cn(
                        'font-mono text-[9.5px] tnum',
                        setup.netR >= 0 ? 'text-mint' : 'text-coral',
                      )}
                    >
                      {formatR(setup.netR, 1)}
                    </span>
                  </div>
                  <div className="mt-1 h-[2px] overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className={cn(
                        'h-full rounded-full',
                        setup.netR >= 0 ? 'bg-mint/80' : 'bg-coral/80',
                      )}
                      style={{
                        width: `${Math.max(6, (Math.abs(setup.netR) / maxSetupR) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="animate-fade-up rounded-xl border border-white/[0.085] bg-ink-850/95 p-3.5 shadow-float [animation-delay:520ms] backdrop-blur-md">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-fog-500">
                Session edge
              </p>
              <span className="font-mono text-[7.5px] uppercase tracking-[0.1em] text-fog-600">
                Net R
              </span>
            </div>
            <div className="mt-3 space-y-2.5">
              {sessions.map((session) => (
                <div key={session.session}>
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-fog-300">
                      {session.session === 'New York' ? 'NY' : session.session}
                    </span>
                    <span
                      className={cn(
                        'font-mono text-[9.5px] tnum',
                        session.netR >= 0 ? 'text-mint' : 'text-coral',
                      )}
                    >
                      {formatR(session.netR, 1)}
                    </span>
                  </div>
                  <div className="mt-1 h-[2px] overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className={cn(
                        'h-full rounded-full',
                        session.netR >= 0 ? 'bg-acid/80' : 'bg-coral/80',
                      )}
                      style={{
                        width: `${Math.max(6, (Math.abs(session.netR) / maxSessionR) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Measuring rail */}
      <div aria-hidden className="absolute -right-10 top-24 hidden 2xl:block">
        <div className="flex flex-col gap-2">
          {Array.from({ length: 12 }).map((_, index) => (
            <span
              key={index}
              className={cn('block h-px bg-white/15', index % 4 === 0 ? 'w-3' : 'w-1.5')}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
