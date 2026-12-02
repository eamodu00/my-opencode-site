import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { Logo } from '../../components/ui/Logo'

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Overview', to: '#product' },
      { label: 'Analytics', to: '#analytics' },
      { label: 'How it works', to: '#how-it-works' },
      { label: 'Demo journal', to: '/demo' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Get started', to: '/signup' },
      { label: 'Log in', to: '/login' },
      { label: 'My journal', to: '/journal' },
      { label: 'Reset password', to: '/forgot-password' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy', to: '/privacy' },
      { label: 'Terms', to: '/terms' },
    ],
  },
]

export function LandingFooter() {
  return (
    <footer className="relative border-t border-white/[0.07] bg-ink-975/60">
      <div className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8 sm:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,minmax(0,1fr))]">
          <div className="max-w-[34ch]">
            <Logo />
            <p className="mt-4 text-[12.5px] leading-relaxed text-fog-400">
              A trading journal built around R-multiples. Record executions, review the evidence,
              and read your edge from the log itself.
            </p>
            <a
              href="https://github.com/eamodu00/my-opencode-site"
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-fog-500 transition-colors hover:text-fog-200"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Source on GitHub
            </a>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-fog-500">
                {column.title}
              </p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.to.startsWith('#') ? (
                      <a
                        href={link.to}
                        className="text-[12.5px] text-fog-300 transition-colors hover:text-acid"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        to={link.to}
                        className="text-[12.5px] text-fog-300 transition-colors hover:text-acid"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.06] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-fog-600">
            © {new Date().getFullYear()} EDGELOG · Trading journal
          </p>
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-fog-600">
            Your journal stays yours
          </p>
        </div>
      </div>
    </footer>
  );
}
