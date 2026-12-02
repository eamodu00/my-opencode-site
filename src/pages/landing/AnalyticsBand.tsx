import { ArrowUpRight } from 'lucide-react'
import { formatPercent, formatR } from '../../lib/format'
import { EquityCurve } from '../../components/charts/EquityCurve'
import { Reveal } from '../../components/ui/Reveal'
import { demoJournal } from './demoJournal'

const { trades, metrics, setups, sessions } = demoJournal

const bestSetup = setups[0]
const bestSession = [...sessions].sort((a, b) => b.netR - a.netR)[0]
const weakestSession = [...sessions].sort((a, b) => a.netR - b.netR)[0]

function Fact({
  label,
  value,
  detail,
  tone = 'neutral',
}: {
  label: string
  value: string
  detail: string
  tone?: 'neutral' | 'positive' | 'negative'
}) {
  return (
    <div className="border-t border-white/[0.07] pt-4">
      <p className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-fog-500">{label}</p>
      <p
        className={
          tone === 'positive'
            ? 'mt-2 font-mono text-[26px] leading-none tracking-[-0.04em] text-mint tnum'
            : tone === 'negative'
              ? 'mt-2 font-mono text-[26px] leading-none tracking-[-0.04em] text-coral tnum'
              : 'mt-2 font-mono text-[26px] leading-none tracking-[-0.04em] text-fog-100 tnum'
        }
      >
        {value}
      </p>
      <p className="mt-2 text-[11.5px] leading-relaxed text-fog-400">{detail}</p>
    </div>
  )
}

export function AnalyticsBand() {
  return (
    <section
      id="analytics"
      className="relative scroll-mt-24 overflow-hidden border-y border-white/[0.06] bg-ink-925/50 py-16 sm:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(70% 60% at 80% 20%, rgba(201,245,107,0.06), transparent 70%)',
        }}
      />
      <div
        aria-hidden
        className="noise-layer pointer-events-none absolute inset-0 opacity-[0.018] mix-blend-soft-light"
      />

      <div className="relative mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-16">
          <div>
            <Reveal>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] tracking-[0.16em] text-acid/70">03</span>
                <span className="h-px w-6 bg-white/15" />
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-fog-400">
                  Analytics
                </span>
              </div>
            </Reveal>

            <Reveal delay={70}>
              <h2 className="mt-5 font-display text-[clamp(1.9rem,3.4vw,3rem)] font-medium leading-[1.06] tracking-[-0.035em] text-fog-100">
                Your edge, stated
                <br />
                plainly.
              </h2>
            </Reveal>

            <Reveal delay={130}>
              <p className="mt-4 max-w-[42ch] text-[14px] leading-relaxed text-fog-400">
                Not a wall of charts — three answers. Where the money comes from, which session
                pays for the rest, and how deep the drawdown has actually been.
              </p>
            </Reveal>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <Reveal delay={60}>
                <Fact
                  label="Best setup"
                  value={bestSetup ? formatR(bestSetup.netR, 1) : '—'}
                  detail={
                    bestSetup
                      ? `${bestSetup.setup} · ${bestSetup.trades} trades · ${formatPercent(bestSetup.winRate, 0)} win`
                      : 'No sample data'
                  }
                  tone="positive"
                />
              </Reveal>
              <Reveal delay={120}>
                <Fact
                  label="Best session"
                  value={bestSession ? formatR(bestSession.netR, 1) : '—'}
                  detail={
                    bestSession
                      ? `${bestSession.session} · ${bestSession.trades} trades`
                      : 'No sample data'
                  }
                  tone="positive"
                />
              </Reveal>
              <Reveal delay={180}>
                <Fact
                  label="Weakest session"
                  value={weakestSession ? formatR(weakestSession.netR, 1) : '—'}
                  detail={
                    weakestSession
                      ? `${weakestSession.session} · ${weakestSession.trades} trades`
                      : 'No sample data'
                  }
                  tone={weakestSession && weakestSession.netR < 0 ? 'negative' : 'neutral'}
                />
              </Reveal>
              <Reveal delay={240}>
                <Fact
                  label="Max drawdown"
                  value={formatR(-metrics.maxDrawdownR, 1)}
                  detail={`Peak-to-trough across ${trades.length} sample trades`}
                  tone="negative"
                />
              </Reveal>
            </div>
          </div>

          <Reveal delay={120}>
            <div className="relative">
              <div
                aria-hidden
                className="absolute -inset-6 -z-10 rounded-3xl opacity-60 blur-2xl"
                style={{
                  background:
                    'radial-gradient(50% 50% at 50% 50%, rgba(201,245,107,0.06), transparent 70%)',
                }}
              />
              <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-ink-950/70 shadow-float">
                <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-fog-400">
                      Cumulative R
                    </p>
                    <p className="mt-1 font-mono text-[20px] leading-none tracking-[-0.03em] text-fog-100 tnum">
                      {formatR(metrics.netR)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full border border-mint/20 bg-mint/[0.07] px-2 py-0.5">
                    <ArrowUpRight className="h-3 w-3 text-mint" />
                    <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-mint">
                      {formatPercent(metrics.winRate, 1)} win
                    </span>
                  </div>
                </div>
                <div className="px-1 pb-2 pt-4">
                  <EquityCurve trades={trades} height={318} />
                </div>
                <div className="grid grid-cols-3 divide-x divide-white/[0.06] border-t border-white/[0.06]">
                  {[
                    ['Trades', String(metrics.total)],
                    ['Profit factor', metrics.profitFactor.toFixed(2)],
                    ['Average R', formatR(metrics.avgR)],
                  ].map(([label, value]) => (
                    <div key={label} className="px-4 py-3">
                      <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-fog-500">
                        {label}
                      </p>
                      <p className="mt-1 font-mono text-[12px] text-fog-200 tnum">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
