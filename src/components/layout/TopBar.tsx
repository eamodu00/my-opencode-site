import { Menu, Plus } from 'lucide-react'
import type { View } from '../../types'
import type { JournalMode } from '../../data/trades/types'
import { formatDate } from '../../lib/format'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Logo'
import { ModeSwitch } from '../../features/journal/ModeSwitch'

const VIEW_LABELS: Record<View, string> = {
  overview: 'Overview',
  trades: 'Trade log',
  analytics: 'Analytics',
}

interface TopBarProps {
  mode: JournalMode
  view: View
  onOpenNav: () => void
  onAddTrade: () => void
}

export function TopBar({ mode, view, onOpenNav, onAddTrade }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.055] bg-ink-950/75 backdrop-blur-xl">
      <div className="flex h-14 items-center gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          size="icon-sm"
          className="lg:hidden"
          onClick={onOpenNav}
          aria-label="Open navigation"
        >
          <Menu className="h-[18px] w-[18px]" />
        </Button>

        <div className="lg:hidden">
          <Logo />
        </div>

        <div className="hidden items-center gap-2.5 lg:flex">
          <span className="eyebrow text-fog-500">
            {mode === 'demo' ? 'Demo' : 'Journal'}
          </span>
          <span className="font-mono text-[10px] text-fog-600">/</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fog-300">
            {VIEW_LABELS[view]}
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <ModeSwitch />

          {mode === 'demo' ? (
            <div className="hidden items-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.02] px-2.5 py-1 md:flex">
              <span className="relative flex h-1 w-1">
                <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-acid" />
                <span className="relative inline-flex h-1 w-1 rounded-full bg-acid" />
              </span>
              <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-fog-400">
                Sample data
              </span>
            </div>
          ) : null}

          <span className="hidden font-mono text-[9.5px] uppercase tracking-[0.08em] text-fog-500 xl:block">
            {formatDate(new Date().toISOString())}
          </span>

          <span className="hidden h-4 w-px bg-white/[0.08] sm:block" />

          <Button variant="primary" size="sm" onClick={onAddTrade}>
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New trade</span>
            <span className="sm:hidden">Add</span>
            <kbd className="ml-0.5 hidden rounded border border-ink-950/20 bg-ink-950/10 px-1 py-px font-mono text-[8.5px] font-medium text-ink-950/60 lg:inline">
              N
            </kbd>
          </Button>
        </div>
      </div>
    </header>
  )
}
