import { Link } from 'react-router-dom'
import { ArrowRight, Compass } from 'lucide-react'
import { buttonClasses } from '../components/ui/Button'
import { Logo } from '../components/ui/Logo'
import { usePageTitle } from '../hooks/usePageTitle'

export function NotFoundPage() {
  usePageTitle('Page not found — EDGELOG')
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-950 px-5">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(700px 400px at 50% 0%, rgba(201,245,107,0.05), transparent 70%)',
        }}
      />
      <div className="relative w-full max-w-md text-center">
        <Logo className="justify-center" />
        <p className="mt-10 font-mono text-[10px] uppercase tracking-[0.22em] text-fog-500">
          Error 404
        </p>
        <h1 className="mt-3 font-display text-[34px] leading-[1.05] tracking-[-0.03em] text-fog-100">
          This page is not in the log.
        </h1>
        <p className="mt-3 text-[13px] leading-relaxed text-fog-400">
          The address does not match a page in EDGELOG. Head back to the product, or open the
          demo journal.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
          <Link to="/" className={buttonClasses({ variant: 'primary', size: 'md' })}>
            Back to EDGELOG
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link to="/demo" className={buttonClasses({ variant: 'secondary', size: 'md' })}>
            <Compass className="h-3.5 w-3.5" />
            Explore demo
          </Link>
        </div>
      </div>
    </div>
  )
}
