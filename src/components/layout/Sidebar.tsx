import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Download,
  LayoutDashboard,
  LogOut,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TradeWithMetrics, View } from '../../types'
import type { JournalMode } from '../../data/trades/types'
import { computeMetrics } from '../../lib/tradeMath'
import { formatMoney, formatPercent, formatR } from '../../lib/format'
import { cn } from '../../lib/utils'
import { Logo } from '../ui/Logo'

interface NavItem {
  view: View
  label: string
  icon: LucideIcon
}

const NAV_ITEMS: NavItem[] = [
  { view: 'overview', label: 'Overview', icon: LayoutDashboard },
  { view: 'trades', label: 'Trade log', icon: BookOpen },
  { view: 'analytics', label: 'Analytics', icon: BarChart3 },
]

interface SidebarContentProps {
  mode: JournalMode
  view: View
  trades: TradeWithMetrics[]
  onNavigate: (view: View) => void
  onAddTrade: () => void
  onExport: () => void
  onResetDemo?: () => void
  /** Present in the personal journal: the signed-in identity and a way out. */
  accountEmail?: string | null
  onSignOut?: () => void
  onClose?: () => void
}

function SidebarContent({
  mode,
  view,
  trades,
  onNavigate,
  onAddTrade,
  onExport,
  onResetDemo,
  accountEmail,
  onSignOut,
  onClose,
}: SidebarContentProps) {
  const month = useMemo(() => {
    const now = new Date()
    const subset = trades.filter((trade) => {
      const date = new Date(trade.date)
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
    })
    return { trades: subset, metrics: computeMetrics(subset) }
  }, [trades])

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pb-7 pt-5">
        <Logo />
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-fog-400 transition-colors hover:bg-white/[0.06] hover:text-fog-100"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <nav aria-label="Primary" className="px-3">
        <p className="eyebrow mb-2 px-2.5">Workspace</p>
        <div className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const active = view === item.view
            const Icon = item.icon
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group relative flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-[12.5px] font-medium transition-colors duration-200',
                  active
                    ? 'bg-white/[0.055] text-fog-100'
                    : 'text-fog-400 hover:bg-white/[0.028] hover:text-fog-200',
                )}
              >
                {active ? (
                  <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-acid shadow-[0_0_10px_rgba(201,245,107,0.65)]" />
                ) : null}
                <Icon
                  className={cn(
                    'h-4 w-4 transition-colors',
                    active ? 'text-acid' : 'text-fog-500 group-hover:text-fog-300',
                  )}
                />
                <span className="flex-1 text-left">{item.label}</span>
                {item.view === 'trades' ? (
                  <span className="font-mono text-[9px] text-fog-500 tnum">
                    {trades.length}
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
      </nav>

      <div className="mx-3 mt-6 h-px bg-white/[0.055]" />

      <div className="px-3 pt-5">
        <button
          type="button"
          onClick={onAddTrade}
          className="group flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/[0.1] px-3 py-2.5 text-[11.5px] font-medium text-fog-400 transition-colors hover:border-acid/30 hover:bg-acid/[0.035] hover:text-acid"
        >
          <span className="text-base leading-none text-fog-500 transition-colors group-hover:text-acid">
            +
          </span>
          Log a trade
        </button>
      </div>

      <div className="mt-auto p-3">
        <div className="relative overflow-hidden rounded-xl border border-white/[0.07] bg-gradient-to-b from-white/[0.04] to-transparent p-3.5">
          <div className="pointer-events-none absolute -right-8 -top-10 h-24 w-24 rounded-full bg-acid/[0.06] blur-2xl" />
          <div className="relative flex items-center justify-between">
            <span className="eyebrow">This month</span>
            <span className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-fog-500">
              <span className="relative flex h-1 w-1">
                <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-acid" />
                <span className="relative inline-flex h-1 w-1 rounded-full bg-acid" />
              </span>
              {mode === 'demo' ? 'Demo' : 'Live'}
            </span>
          </div>
          <div
            className={cn(
              'relative mt-2.5 text-[23px] font-medium leading-none tracking-[-0.04em] tnum',
              month.metrics.netR >= 0 ? 'text-fog-100' : 'text-coral',
            )}
          >
            {formatR(month.metrics.netR)}
          </div>
          <div className="relative mt-1.5 flex items-center justify-between text-[10px] text-fog-500">
            <span>
              {month.metrics.total} {month.metrics.total === 1 ? 'trade' : 'trades'}
            </span>
            <span>{formatPercent(month.metrics.winRate, 0)} win</span>
          </div>
          <div className="relative mt-3 h-[3px] overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-acid/35 to-acid transition-[width] duration-700"
              style={{ width: `${Math.max(2, month.metrics.winRate)}%` }}
            />
          </div>
          <p className="relative mt-2 font-mono text-[9px] text-fog-500 tnum">
            {formatMoney(month.metrics.totalPnl)} realised · {formatR(month.metrics.avgR)} avg
          </p>
        </div>

        <div className="mt-3 space-y-0.5">
          <Link
            to="/"
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11px] text-fog-400 transition-colors hover:bg-white/[0.04] hover:text-fog-200"
          >
            <ArrowUpRight className="h-3.5 w-3.5 text-fog-500" />
            Back to homepage
          </Link>
          <button
            type="button"
            onClick={onExport}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11px] text-fog-400 transition-colors hover:bg-white/[0.04] hover:text-fog-200"
          >
            <Download className="h-3.5 w-3.5 text-fog-500" />
            Export journal
            <span className="ml-auto font-mono text-[9px] text-fog-600">
              {trades.length}
            </span>
          </button>
          {onResetDemo ? (
            <button
              type="button"
              onClick={onResetDemo}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11px] text-fog-400 transition-colors hover:bg-white/[0.04] hover:text-fog-200"
            >
              <RotateCcw className="h-3.5 w-3.5 text-fog-500" />
              Reset demo data
            </button>
          ) : null}
        </div>

        {onSignOut ? (
          <div className="mt-3 flex items-center gap-2 border-t border-white/[0.05] px-2.5 pt-3">
            <span
              aria-hidden
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] font-mono text-[9px] uppercase text-fog-300"
            >
              {(accountEmail ?? '?').slice(0, 1)}
            </span>
            <span
              className="min-w-0 flex-1 truncate font-mono text-[9px] text-fog-500"
              title={accountEmail ?? undefined}
            >
              {accountEmail ?? 'Signed in'}
            </span>
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-fog-500 transition-colors hover:bg-white/[0.06] hover:text-fog-200"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="mt-3 flex items-center gap-1.5 border-t border-white/[0.05] px-2.5 pt-3">
            <ShieldCheck className="h-3 w-3 text-fog-600" />
            <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-fog-600">
              {mode === 'demo' ? 'Session only · sample data' : 'Synced · your account'}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

interface SidebarProps extends SidebarContentProps {
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({
  mobileOpen,
  onCloseMobile,
  ...contentProps
}: SidebarProps) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col overflow-y-auto overscroll-contain border-r border-white/[0.06] bg-ink-925/70 backdrop-blur-xl lg:flex">
        <SidebarContent {...contentProps} />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 animate-fade-in bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden
          />
          <aside className="absolute inset-y-0 left-0 flex w-[286px] flex-col overflow-y-auto overscroll-contain border-r border-white/[0.09] bg-ink-925 shadow-float animate-slide-in-left">
            <SidebarContent {...contentProps} onClose={onCloseMobile} />
          </aside>
        </div>
      ) : null}
    </>
  )
}
