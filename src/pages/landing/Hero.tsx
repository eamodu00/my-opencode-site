import { Link } from 'react-router-dom'
import { ArrowRight, Play } from 'lucide-react'
import { buttonClasses } from '../../components/ui/Button'
import { HeroConsole } from './HeroConsole'

const CAPABILITIES = [
  'R-multiple math',
  'Setup + session edge',
  'Sortable trade log',
  'CSV export',
]

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 sm:pt-32 lg:pt-36">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '76px 76px',
          maskImage:
            'radial-gradient(78% 62% at 46% 26%, black 20%, rgba(0,0,0,0.55) 58%, transparent 88%)',
          WebkitMaskImage:
            'radial-gradient(78% 62% at 46% 26%, black 20%, rgba(0,0,0,0.55) 58%, transparent 88%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 top-0 -z-10 h-[520px] w-[520px] opacity-70"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(201,245,107,0.07), transparent 68%)',
        }}
      />

      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_1fr] lg:gap-8 xl:gap-4">
          <div className="relative max-w-[600px]">
            <div
              className="animate-fade-up flex items-center gap-3 [animation-delay:40ms]"
              style={{ animationFillMode: 'both' }}
            >
              <span className="h-1.5 w-1.5 bg-acid" />
              <span className="font-mono text-[9.5px] uppercase tracking-[0.24em] text-fog-400">
                Trading journal · R-multiple analytics
              </span>
            </div>

            <h1 className="mt-7 max-w-[15ch] font-display text-[clamp(2.5rem,4.55vw,3.9rem)] font-medium leading-[0.98] tracking-[-0.045em] text-fog-100">
              <span className="block overflow-hidden pb-[0.06em]">
                <span
                  className="block animate-line-rise"
                  style={{ animationDelay: '120ms', animationFillMode: 'both' }}
                >
                  Turn executions
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <span
                  className="block animate-line-rise"
                  style={{ animationDelay: '220ms', animationFillMode: 'both' }}
                >
                  into evidence<span className="text-acid">.</span>
                </span>
              </span>
            </h1>

            <p
              className="mt-6 max-w-[46ch] animate-fade-up text-[14.5px] leading-[1.7] text-fog-300 [animation-delay:420ms] sm:text-[15px]"
              style={{ animationFillMode: 'both' }}
            >
              EDGELOG is a trading journal built around R-multiples, so every setup, session and
              decision is measured against the record — not the feeling.
            </p>

            <div
              className="mt-8 flex animate-fade-up flex-wrap items-center gap-2.5 [animation-delay:520ms]"
              style={{ animationFillMode: 'both' }}
            >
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

            <p
              className="mt-4 animate-fade-up font-mono text-[9.5px] uppercase tracking-[0.12em] text-fog-500 [animation-delay:600ms]"
              style={{ animationFillMode: 'both' }}
            >
              Email sign-up · the demo needs no account
            </p>
          </div>

          <div className="relative lg:pl-4">
            <HeroConsole />
          </div>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-3 border-y border-white/[0.06] py-4 sm:grid-cols-4 lg:mt-8">
          {CAPABILITIES.map((item) => (
            <span
              key={item}
              className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-fog-500"
            >
              <span className="h-1 w-1 shrink-0 bg-acid/60" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
