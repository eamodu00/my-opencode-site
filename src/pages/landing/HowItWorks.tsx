import { cn } from '../../lib/utils'
import { formatPercent, formatR } from '../../lib/format'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from './SectionHeading'
import { demoJournal } from './demoJournal'

const { metrics, setups } = demoJournal

const STEPS = [
  {
    number: '01',
    title: 'Log the execution',
    body: 'Entry, stop and exit. EDGELOG derives the R multiple and the P&L the moment the trade is saved, so the record is never a judgment call made after the fact.',
    detail: 'Long · EUR/USD · 1.0850 → 1.0910 · stop 1.0820',
  },
  {
    number: '02',
    title: 'Review the evidence',
    body: 'Filter by period, session, setup, direction or result. Every card, chart and table answers the same question from the same filtered dataset.',
    detail: 'Win rate, profit factor and expectancy follow the filter',
  },
  {
    number: '03',
    title: 'Refine the playbook',
    body: 'Keep what survives the record and cut what only feels right. Setup and session breakdowns show where the R actually comes from.',
    detail: 'Setup and session edge, ranked by net R',
  },
]

function FormVignette() {
  const fields = [
    { label: 'Entry', value: '1.0850' },
    { label: 'Stop', value: '1.0820' },
    { label: 'Exit', value: '1.0910' },
  ]

  return (
    <div className="rounded-xl border border-white/[0.08] bg-ink-900/70 p-4 shadow-panel">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-fog-500">
          Log a trade
        </span>
        <span className="rounded-full border border-mint/25 bg-mint/[0.08] px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-mint">
          +2.00R
        </span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {fields.map((field) => (
          <div key={field.label}>
            <p className="font-mono text-[7.5px] uppercase tracking-[0.14em] text-fog-500">
              {field.label}
            </p>
            <div className="mt-1 rounded-md border border-white/[0.08] bg-ink-950/70 px-2 py-1.5 font-mono text-[10.5px] text-fog-200 tnum">
              {field.value}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5">
        <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-fog-500">
          R = reward ÷ risk
        </span>
        <span className="font-mono text-[10px] text-acid tnum">+$400.00</span>
      </div>
    </div>
  )
}

function MetricsVignette() {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-ink-900/70 p-4 shadow-panel">
      <div className="flex items-end justify-between">
        <div>
          <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-fog-500">Net R</p>
          <p className="mt-1 font-mono text-[26px] leading-none tracking-[-0.04em] text-fog-100 tnum">
            {formatR(metrics.netR)}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-fog-500">
            Win rate
          </p>
          <p className="mt-1 font-mono text-[14px] leading-none text-fog-200 tnum">
            {formatPercent(metrics.winRate, 1)}
          </p>
        </div>
      </div>

      <div className="mt-3 flex h-[52px] items-end gap-1">
        {Array.from({ length: 22 }).map((_, index) => {
          const height = 18 + ((index * 37) % 34)
          return (
            <span
              key={index}
              className={cn('flex-1 rounded-[1px]', index % 7 === 0 ? 'bg-acid/70' : 'bg-white/15')}
              style={{ height: `${height}%` }}
            />
          )
        })}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5 font-mono text-[8px] uppercase tracking-[0.1em] text-fog-500">
        <span>{metrics.total} trades</span>
        <span>{formatR(metrics.avgR)} avg</span>
      </div>
    </div>
  )
}

function SetupVignette() {
  const top = setups.slice(0, 3)

  return (
    <div className="rounded-xl border border-white/[0.08] bg-ink-900/70 p-4 shadow-panel">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-fog-500">
          Setup edge
        </span>
        <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-fog-600">net R</span>
      </div>
      <div className="mt-3 space-y-2">
        {top.map((setup, index) => (
          <div
            key={setup.setup}
            className="flex items-center justify-between rounded-lg border border-white/[0.05] bg-white/[0.018] px-2.5 py-2"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span className="font-mono text-[8px] text-fog-600">0{index + 1}</span>
              <span className="truncate text-[10.5px] text-fog-200">{setup.setup}</span>
            </div>
            <span
              className={cn(
                'font-mono text-[10px] tnum',
                setup.netR >= 0 ? 'text-mint' : 'text-coral',
              )}
            >
              {formatR(setup.netR, 1)}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-3 font-mono text-[8px] uppercase tracking-[0.1em] text-fog-600">
        Ranked from the log, not from memory
      </p>
    </div>
  )
}

const VIGNETTES = [<FormVignette />, <MetricsVignette />, <SetupVignette />]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <SectionHeading
          index="04"
          eyebrow="How it works"
          title="Three steps, repeated honestly."
          description="EDGELOG is deliberately small. The cycle is short, and each pass through it makes the next decision slightly less emotional."
        />

        <div className="relative mt-12">
          <div
            aria-hidden
            className="absolute bottom-6 left-[7px] top-2 w-px bg-gradient-to-b from-acid/45 via-white/10 to-transparent"
          />

          <ol className="space-y-10 sm:space-y-14">
            {STEPS.map((step, index) => (
              <Reveal as="li" key={step.number} delay={index * 60} className="relative pl-9 sm:pl-12">
                <span className="absolute left-0 top-1.5 flex h-[15px] w-[15px] items-center justify-center rounded-full border border-acid/30 bg-ink-950">
                  <span className="h-[5px] w-[5px] rounded-full bg-acid" />
                </span>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:items-center lg:gap-12">
                  <div>
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-[10px] tracking-[0.16em] text-acid/70">
                        {step.number}
                      </span>
                      <h3 className="font-display text-[22px] leading-tight tracking-[-0.03em] text-fog-100 sm:text-[25px]">
                        {step.title}
                      </h3>
                    </div>
                    <p className="mt-3 max-w-[46ch] text-[13px] leading-relaxed text-fog-400">
                      {step.body}
                    </p>
                    <p className="mt-3 font-mono text-[8.5px] uppercase tracking-[0.1em] text-fog-600">
                      {step.detail}
                    </p>
                  </div>

                  <div className="lg:pl-4">{VIGNETTES[index]}</div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
