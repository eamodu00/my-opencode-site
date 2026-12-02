import { FlaskConical, UserRound } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { cn } from '../../lib/utils'

/**
 * Global source-of-truth switch. The two modes never share data: the demo
 * repository is seeded and session-scoped, the personal journal is Supabase.
 */
export function ModeSwitch({ className }: { className?: string }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const active = pathname.startsWith('/journal') ? 'journal' : 'demo'

  const options = [
    { mode: 'demo' as const, label: 'Demo', icon: FlaskConical, to: '/demo' },
    { mode: 'journal' as const, label: 'My journal', icon: UserRound, to: '/journal' },
  ]

  return (
    <div
      role="tablist"
      aria-label="Journal mode"
      className={cn(
        'flex items-center gap-0.5 rounded-full border border-white/[0.07] bg-white/[0.025] p-0.5',
        className,
      )}
    >
      {options.map((option) => {
        const selected = active === option.mode
        const Icon = option.icon
        return (
          <button
            key={option.mode}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => {
              if (!selected) navigate(option.to)
            }}
            className={cn(
              'flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] transition-colors duration-200 sm:px-3',
              selected
                ? 'bg-acid/[0.12] text-acid'
                : 'text-fog-500 hover:bg-white/[0.04] hover:text-fog-200',
            )}
          >
            <Icon className="h-3 w-3" />
            <span className="hidden sm:inline">{option.label}</span>
            <span className="sr-only sm:hidden">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
