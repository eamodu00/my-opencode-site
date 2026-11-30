import { useEffect, useMemo, useState } from 'react'
import type {
  TradeDraft,
  TradeFilters,
  TradeWithMetrics,
  View,
} from './types'
import { useTrades } from './hooks/useTrades'
import { defaultFilters, filterTrades } from './lib/filters'
import {
  computeMetrics,
  computeSetupStats,
  enrichTrades,
} from './lib/tradeMath'
import { downloadTradesCsv } from './lib/csv'
import { formatDate, formatR } from './lib/format'
import { formatPair, isEditableTarget } from './lib/utils'
import { useToast } from './components/ui/Toast'
import { Sidebar } from './components/layout/Sidebar'
import { TopBar } from './components/layout/TopBar'
import { TradeForm } from './components/TradeForm'
import { ConfirmDialog } from './components/ui/ConfirmDialog'
import { Overview } from './views/Overview'
import { TradeLog } from './views/TradeLog'
import { Analytics } from './views/Analytics'

export default function App() {
  const {
    trades,
    addTrade,
    updateTrade,
    deleteTrade,
    restoreDemo,
    storageError,
  } = useTrades()
  const { notify } = useToast()

  const [view, setView] = useState<View>('overview')
  const [filters, setFilters] = useState<TradeFilters>(defaultFilters)
  const [navOpen, setNavOpen] = useState(false)
  const [form, setForm] = useState<{ trade: TradeWithMetrics | null } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<TradeWithMetrics | null>(null)
  const [resetOpen, setResetOpen] = useState(false)

  const allTrades = useMemo(() => enrichTrades(trades), [trades])
  const filteredTrades = useMemo(
    () => filterTrades(allTrades, filters),
    [allTrades, filters],
  )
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

  const openEdit = (trade: TradeWithMetrics) => {
    setForm({ trade })
  }

  const handleSave = (draft: TradeDraft) => {
    if (form?.trade) {
      updateTrade(form.trade.id, draft)
      notify('Trade updated — every metric recalculated.', 'success')
    } else {
      addTrade(draft)
      notify(`Trade logged — ${formatPair(draft.pair)} ${draft.direction}.`, 'success')
    }
    setForm(null)
  }

  const handleDelete = () => {
    if (!deleteTarget) return
    deleteTrade(deleteTarget.id)
    setDeleteTarget(null)
    notify('Trade deleted. Metrics updated.', 'info')
  }

  const handleReset = () => {
    const demo = restoreDemo()
    setResetOpen(false)
    setFilters(defaultFilters)
    notify(`Demo journal restored — ${demo.length} trades.`, 'success')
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
    setView(next)
    setNavOpen(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  const updateFilters = (patch: Partial<TradeFilters>) => {
    setFilters((previous) => ({ ...previous, ...patch }))
  }

  const clearFilters = () => setFilters(defaultFilters)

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
        !resetOpen
      ) {
        event.preventDefault()
        openCreate()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [deleteTarget, form, resetOpen])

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
        view={view}
        trades={allTrades}
        onNavigate={navigate}
        onAddTrade={openCreate}
        onExport={() => exportTrades(allTrades, 'trades')}
        onResetDemo={() => setResetOpen(true)}
        mobileOpen={navOpen}
        onCloseMobile={() => setNavOpen(false)}
      />

      <div className="relative z-10 lg:pl-[248px]">
        <TopBar view={view} onOpenNav={() => setNavOpen(true)} onAddTrade={openCreate} />

        <main className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-7">
          {storageError ? (
            <div className="mb-4 rounded-xl border border-coral/20 bg-coral/[0.06] px-4 py-2.5 text-[11px] text-coral">
              Local storage is unavailable. Changes will be lost when this tab is closed.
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
              onRestoreDemo={() => setResetOpen(true)}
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
              onRestoreDemo={() => setResetOpen(true)}
            />
          ) : null}

          <footer className="mt-10 flex flex-col gap-2 border-t border-white/[0.05] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fog-600">
              EDGELOG · Built for deliberate traders
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fog-600">
              Local-first · {allTrades.length} trades on this device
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

      <ConfirmDialog
        open={resetOpen}
        title="Reset demo journal?"
        description="This replaces the current journal with a fresh set of realistic demo trades. Any trades you have logged or edited will be lost."
        confirmLabel="Reset demo data"
        tone="danger"
        onConfirm={handleReset}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  )
}
