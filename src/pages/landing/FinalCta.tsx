import { Link } from 'react-router-dom'
import { ArrowRight, Play } from 'lucide-react'
import { buttonClasses } from '../../components/ui/Button'
import { Reveal } from '../../components/ui/Reveal'

export function FinalCta() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.09] bg-ink-900/70 px-6 py-14 text-center shadow-float sm:px-12 sm:py-20">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-acid/50 to-transparent"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(60% 80% at 50% 0%, rgba(201,245,107,0.08), transparent 70%)',
              }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.028) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.028) 1px, transparent 1px)',
                backgroundSize: '56px 56px',
                maskImage: 'radial-gradient(70% 100% at 50% 0%, black, transparent 80%)',
                WebkitMaskImage:
                  'radial-gradient(70% 100% at 50% 0%, black, transparent 80%)',
              }}
            />

            <div className="relative">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.24em] text-acid/80">
                Start the record
              </p>
              <h2 className="mx-auto mt-5 max-w-[18ch] font-display text-[clamp(1.95rem,4.2vw,3.4rem)] font-medium leading-[1.02] tracking-[-0.04em] text-fog-100">
                Your next edge starts with a record.
              </h2>
              <p className="mx-auto mt-4 max-w-[46ch] text-[13.5px] leading-relaxed text-fog-400">
                Log the trades you take. Let the journal tell you which ones were worth taking.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
                <Link
                  to="/signup"
                  className={buttonClasses({ variant: 'primary', size: 'lg', className: 'group' })}
                >
                  Get started
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
                <Link to="/demo" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
                  <Play className="h-3.5 w-3.5 text-acid" />
                  Explore demo
                </Link>
              </div>

              <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.14em] text-fog-600">
                Email sign-up · demo needs no account
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
