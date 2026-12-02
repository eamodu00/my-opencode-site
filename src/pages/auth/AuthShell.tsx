import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useAuth } from '../../app/AuthProvider'
import { Logo } from '../../components/ui/Logo'

const FACTS = [
  {
    index: '01',
    title: 'R-multiple maths',
    detail: 'Risk-normalised results across every pair and position size.',
  },
  {
    index: '02',
    title: 'Setup and session edge',
    detail: 'Which patterns and which hours actually pay for the rest.',
  },
  {
    index: '03',
    title: 'Private by default',
    detail: 'Your trades belong to your account, enforced in the database.',
  },
]

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen bg-ink-950">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.026) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.026) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(70% 70% at 30% 20%, black 10%, transparent 82%)',
          WebkitMaskImage: 'radial-gradient(70% 70% at 30% 20%, black 10%, transparent 82%)',
        }}
      />

      <div className="relative mx-auto grid min-h-screen w-full max-w-[1280px] lg:grid-cols-[1.04fr_1fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-white/[0.06] px-10 py-10 lg:flex xl:px-14">
          <Link to="/" aria-label="EDGELOG home" className="relative w-fit">
            <Logo />
          </Link>

          <div className="relative max-w-[430px]">
            <div className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 bg-acid" />
              <span className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-fog-400">
                Account access
              </span>
            </div>

            <h2 className="mt-6 font-display text-[clamp(2rem,2.7vw,2.7rem)] font-medium leading-[1.03] tracking-[-0.04em] text-fog-100">
              The record is
              <br />
              the edge<span className="text-acid">.</span>
            </h2>
            <p className="mt-4 max-w-[38ch] text-[13px] leading-relaxed text-fog-400">
              EDGELOG measures every decision in R, so improvement is something you can check
              rather than something you claim.
            </p>

            <dl className="mt-9 space-y-0 border-t border-white/[0.07]">
              {FACTS.map((fact) => (
                <div
                  key={fact.index}
                  className="flex gap-4 border-b border-white/[0.07] py-3.5"
                >
                  <dt className="w-5 shrink-0 pt-0.5 font-mono text-[9px] tracking-[0.12em] text-acid/60">
                    {fact.index}
                  </dt>
                  <div>
                    <dt className="text-[12.5px] font-medium text-fog-200">{fact.title}</dt>
                    <dd className="mt-1 text-[11.5px] leading-relaxed text-fog-500">
                      {fact.detail}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <Link
              to="/demo"
              className="group flex items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 transition-colors duration-200 hover:border-white/[0.14] hover:bg-white/[0.04]"
            >
              <div>
                <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-fog-500">
                  No account required
                </p>
                <p className="mt-1 text-[12.5px] text-fog-200">Explore the demo journal</p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-fog-500 transition-colors group-hover:text-acid" />
            </Link>
          </div>
        </aside>

        <main className="flex min-h-screen flex-col px-5 pb-8 pt-5 sm:px-8 lg:px-12 lg:pb-10 lg:pt-10">
          <div className="flex items-center justify-between lg:hidden">
            <Link to="/" aria-label="EDGELOG home">
              <Logo compact />
            </Link>
            <Link
              to="/"
              className="rounded-lg px-2.5 py-1.5 text-[12px] text-fog-400 transition-colors hover:text-fog-100"
            >
              Back to site
            </Link>
          </div>

          <div className="flex flex-1 items-center justify-center py-10 sm:py-14">
            <div className="w-full max-w-[404px]">{children}</div>
          </div>

          <p className="text-center font-mono text-[8.5px] uppercase tracking-[0.14em] text-fog-600">
            EDGELOG · a journal for decisions, not predictions
          </p>
        </main>
      </div>
    </div>
  )
}

export function AuthHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: ReactNode
  description?: ReactNode
}) {
  return (
    <div>
      <div className="flex items-center gap-2.5">
        <span className="h-px w-5 bg-acid/50" />
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-acid/80">
          {eyebrow}
        </span>
      </div>
      <h1 className="mt-4 font-display text-[30px] font-medium leading-[1.06] tracking-[-0.035em] text-fog-100 sm:text-[34px]">
        {title}
      </h1>
      {description ? (
        <p className="mt-3 text-[13px] leading-relaxed text-fog-400">{description}</p>
      ) : null}
    </div>
  )
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-coral/25 bg-coral/[0.07] px-3.5 py-3 text-[12px] leading-relaxed text-coral"
    >
      {children}
    </div>
  )
}

export function FormSuccess({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="rounded-xl border border-mint/25 bg-mint/[0.07] px-3.5 py-3 text-[12px] leading-relaxed text-mint"
    >
      {children}
    </div>
  )
}

/** Honest state for a build with no Supabase project attached. */
export function ConfigNotice() {
  const { configured } = useAuth()
  if (configured) return null

  return (
    <div className="rounded-xl border border-sand/25 bg-sand/[0.05] px-3.5 py-3">
      <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-sand">
        Accounts not connected
      </p>
      <p className="mt-1.5 text-[11.5px] leading-relaxed text-fog-300">
        This build has no Supabase project attached, so accounts cannot be created or used yet.
        The demo journal works without one.
      </p>
      <p className="mt-1.5 font-mono text-[9px] leading-relaxed text-fog-500">
        Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then restart the dev server.
      </p>
    </div>
  )
}
