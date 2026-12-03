import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { TradeDraft, TradeFilters, TradeWithMetrics, View } from '../../types'
import type { JournalMode, TradeRepository } from '../../data/trades/types'
import { useAuth } from '../../app/AuthProvider'
import { useJournal } from '../../hooks/useJournal'
import { defaultFilters, filterTrades } from '../../lib/filters'
import { computeMetrics, computeSetupStats, enrichTrades } from '../../lib/tradeMath'
import { downloadTradesCsv } from '../../lib/csv'
import { formatDate, formatR } from '../../lib/format'
import { formatPair, isEditableTarget } from '../../lib/utils'
import { useToast } from '../../components/ui/Toast'
import { Sidebar } from '../../components/layout/Sidebar'
import { TopBar } from '../../components/layout/TopBar'
import { TradeForm } from '../../components/TradeForm'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { ErrorState } from '../../components/ui/ErrorState'
import { Overview } from '../../views/Overview'
import { TradeLog } from '../../views/TradeLog'
import { Analytics } from '../../views/Analytics'
import { JournalSkeleton } from './JournalSkeleton'
import { LegacyImportBanner } from './LegacyImportBanner'

const VALID_VIEWS: View[] = ['overview', 'trades', 'analytics']

function readView(value: string | null): View {
  return VALID_VIEWS.includes(value as View) ? (value as View) : 'overview'
}

interface JournalShellProps {
  mode: JournalMode
  repository: TradeRepository
}

/**
 * The trading journal itself. Demo and personal journals share this shell —
 * only the repository behind it changes — so metrics, charts and interactions
 * behave identically in both modes.
 */
export function JournalShell({ mode, repository }: JournalShellProps) {
  const {
    trades,
    status,
    error,
    reload,
    addTrade,
    updateTrade,
    deleteTrade,
    resetDemo,
    canReset,
    persistent,
  } = useJournal(repository)
  const { notify } = useToast()
  const { user, signOut } = useAuth()
  const goTo = useNavigate()

  const [searchParams, setSearchParams] = useSearchParams()
  const view = readView(searchParams.get('view'))

  const [filters, setFilters] = useState<TradeFilters>(defaultFilters)
  const [navOpen, setNavOpen] = useState(false)
  const [form, setForm] = useState<{ trade: TradeWithMetrics | null } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<TradeWithMetrics | null>(null)
  const [resetOpen, setResetOpen] = useState(false)

  const allTrades = useMemo(() => enrichTrades(trades), [trades])
  const filteredTrades = useMemo(() => filterTrades(allTrades, filters), [allTrades, filters])
  const metrics = useMemo(() => computeMetrics(filteredTrades), [filteredTrades])
  const setupStats = useMemo(() => computeSetupStats(filteredTrades), [filteredTrades])
  const setupNames = useMemo(
    () => [...new Set(allTrades.map((trade) => trade.setup))].sort((a, b) => a.localeCompare(b)),
    [allTrades],
  )

  const openCreate = () => {
    setNavOpen(false)
    setForm({ trade: null })
  }

  const openEdit = (trade: TradeWithMetrics) => setForm({ trade })

  const handleSave = async (draft: TradeDraft) => {
    try {
      if (form?.trade) {
        await updateTrade(form.trade.id, draft)
        notify('Trade updated — every metric recalculated.', 'success')
      } else {
        await addTrade(draft)
        notify(`Trade logged — ${formatPair(draft.pair)} ${draft.direction}.`, 'success')
      }
      setForm(null)
    } catch (cause) {
      notify(
        cause instanceof Error && cause.message
          ? cause.message
          : 'The trade could not be saved. Please try again.',
        'error',
      )
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    const target = deleteTarget
    try {
      await deleteTrade(target.id)
      setDeleteTarget(null)
      notify('Trade deleted. Metrics updated.', 'info')
    } catch (cause) {
      notify(
        cause instanceof Error && cause.message
          ? cause.message
          : 'The trade could not be deleted. Please try again.',
        'error',
      )
    }
  }

  const handleSignOut = async () => {
    // Leave the guarded area first so the guard does not race us to /login.
    goTo('/', { replace: true })
    try {
      await signOut()
    } catch (cause) {
      notify(
        cause instanceof Error && cause.message
          ? cause.message
          : 'Sign out failed. Please try again.',
        'error',
      )
    }
  }

  const handleReset = async () => {    try {
      const demo = await resetDemo()
      setResetOpen(false)
      setFilters(defaultFilters)
      notify(`Demo journal restored — ${demo.length} trades.`, 'success')
    } catch (cause) {
      notify(
        cause instanceof Error && cause.message
          ? cause.message
          : 'The demo journal could not be reset.',
        'error',
      )
    }
  }

  const exportTrades = (list: TradeWithMetrics[], label: string) => {
    if (list.length === 0) {
      notify('There are no trades to export.', 'error')
      return
    }
    downloadTradesCsv(list)
    notify(`Exported ${list.length} ${label} as CSV.`, 'success')
  }

  const navigate = (next: View) => {
    const params = new URLSearchParams(searchParams)
    if (next === 'overview') params.delete('view')
    else params.set('view', next)
    setSearchParams(params)
    setNavOpen(false)
  }

  const updateFilters = (patch: Partial<TradeFilters>) => {
    setFilters((previous) => ({ ...previous, ...patch }))
  }

  const clearFilters = () => setFilters(defaultFilters)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [view])

  useEffect(() => {
    document.title =
      mode === 'demo' ? 'Demo journal — EDGELOG' : 'My journal — EDGELOG'
  }, [mode])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key === 'Escape') {
        setNavOpen(false)
        return
      }
      if (
        event.key.toLowerCase() === 'n' &&
        !isEditableTarget(event.target) &&
        !form &&
        !deleteTarget &&
        !resetOpen &&
        status === 'ready'
      ) {
        event.preventDefault()
        openCreate()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [deleteTarget, form, resetOpen, status])

  if (status === 'loading') return <JournalSkeleton />

  if (status === 'error') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950 px-5">
        <ErrorState
          className="w-full max-w-lg"
          title="Your journal did not load"
          message={error ?? 'The journal could not be loaded.'}
          onRetry={() => void reload()}
        />
      </div>
    )
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(900px 520px at 0% 0%, rgba(201,245,107,0.055), transparent 70%), radial-gradient(800px 500px at 100% 0%, rgba(120,150,255,0.028), transparent 70%)',
        }}
      />
      <div
        aria-hidden
        className="noise-layer pointer-events-none fixed inset-0 z-0 opacity-[0.022] mix-blend-soft-light"
      />

      <Sidebar
        mode={mode}
        view={view}
        trades={allTrades}
        onNavigate={navigate}
        onAddTrade={openCreate}
        onExport={() => exportTrades(allTrades, 'trades')}
        onResetDemo={canReset ? () => setResetOpen(true) : undefined}
        accountEmail={mode === 'demo' ? undefined : user?.email ?? null}
        onSignOut={mode === 'demo' ? undefined : () => void handleSignOut()}
        mobileOpen={navOpen}
        onCloseMobile={() => setNavOpen(false)}
      />

      <div className="relative z-10 lg:pl-[248px]">
        <TopBar mode={mode} view={view} onOpenNav={() => setNavOpen(true)} onAddTrade={openCreate} />

        <main className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-7">
          {mode === 'journal' && user ? (
            <LegacyImportBanner
              repository={repository}
              userId={user.id}
              onImported={() => void reload()}
            />
          ) : null}

          {!persistent ? (
            <div className="mb-4 rounded-xl border border-coral/20 bg-coral/[0.06] px-4 py-2.5 text-[11px] text-coral">
              This browser is blocking session storage. Changes stay in memory and disappear when
              the tab closes.
            </div>
          ) : null}

          {mode === 'demo' ? (
            <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-acid/15 bg-acid/[0.035] px-4 py-2.5">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-acid">
                Demo workspace
              </span>
              <span className="text-[11px] text-fog-400">
                Sample trades only. Nothing here touches a real account — create one to start
                your own journal.
              </span>
            </div>
          ) : null}

          {view === 'overview' ? (
            <Overview
              trades={filteredTrades}
              allTrades={allTrades}
              metrics={metrics}
              setups={setupStats}
              filters={filters}
              onPeriodChange={(period) => updateFilters({ period })}
              onNavigate={navigate}
              onAdd={openCreate}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
              onClearFilters={clearFilters}
              onRestoreDemo={canReset ? () => setResetOpen(true) : undefined}
              mode={mode}
            />
          ) : null}

          {view === 'trades' ? (
            <TradeLog
              trades={filteredTrades}
              allTrades={allTrades}
              metrics={metrics}
              filters={filters}
              setups={setupNames}
              onChangeFilters={updateFilters}
              onClearFilters={clearFilters}
              onAdd={openCreate}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
              onExport={() => exportTrades(filteredTrades, 'filtered trades')}
              mode={mode}
            />
          ) : null}

          {view === 'analytics' ? (
            <Analytics
              trades={filteredTrades}
              allTrades={allTrades}
              metrics={metrics}
              setups={setupStats}
              filters={filters}
              onPeriodChange={(period) => updateFilters({ period })}
              onAdd={openCreate}
              onClearFilters={clearFilters}
              onRestoreDemo={canReset ? () => setResetOpen(true) : undefined}
              mode={mode}
            />
          ) : null}

          <footer className="mt-10 flex flex-col gap-2 border-t border-white/[0.05] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fog-600">
              EDGELOG · Built for deliberate traders
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fog-600">
              {mode === 'demo'
                ? `Demo data · ${allTrades.length} sample trades`
                : `Your journal · ${allTrades.length} trades`}
            </span>
          </footer>
        </main>
      </div>

      {form ? (
        <TradeForm
          key={form.trade?.id ?? 'new-trade'}
          open
          trade={form.trade}
          setups={setupNames}
          onClose={() => setForm(null)}
          onSave={handleSave}
          storageNote={
            mode === 'demo'
              ? 'Demo trades reset when this tab closes.'
              : 'Saved to your account.'
          }
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this trade?"
        description={
          deleteTarget
            ? `${formatPair(deleteTarget.pair)} ${deleteTarget.direction} on ${formatDate(
                deleteTarget.date,
              )} at ${formatR(deleteTarget.rMultiple)}. Removing it will recalculate every metric in your journal.`
            : ''
        }
        confirmLabel="Delete trade"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {canReset ? (
        <ConfirmDialog
          open={resetOpen}
          title="Reset demo journal?"
          description="This replaces the current journal with a fresh set of realistic demo trades. Any trades you have logged or edited will be lost."
          confirmLabel="Reset demo data"
          tone="danger"
          onConfirm={handleReset}
          onCancel={() => setResetOpen(false)}
        />
      ) : null}
    </div>
  )
}
