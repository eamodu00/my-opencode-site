import { BookOpen, Download, Plus, SlidersHorizontal } from 'lucide-react'
import type {
  Metrics,
  TradeFilters,
  TradeWithMetrics,
} from '../types'
import type { JournalMode } from '../data/trades/types'
import {
  formatPercent,
  formatR,
} from '../lib/format'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { EmptyState } from '../components/ui/EmptyState'
import { FilterBar } from '../components/FilterBar'
import { TradeTable } from '../components/TradeTable'
import { cn } from '../lib/utils'

interface TradeLogProps {
  trades: TradeWithMetrics[]
  allTrades: TradeWithMetrics[]
  metrics: Metrics
  filters: TradeFilters
  setups: string[]
  onChangeFilters: (patch: Partial<TradeFilters>) => void
  onClearFilters: () => void
  onAdd: () => void
  onEdit: (trade: TradeWithMetrics) => void
  onDelete: (trade: TradeWithMetrics) => void
  onExport: () => void
  mode?: JournalMode
}

export function TradeLog({
  trades,
  allTrades,
  metrics,
  filters,
  setups,
  onChangeFilters,
  onClearFilters,
  onAdd,
  onEdit,
  onDelete,
  onExport,
  mode = 'journal',
}: TradeLogProps) {
  const header = (
    <PageHeader
      eyebrow="Journal"
      title="Trade log"
      description="Every execution, with the math to match. Filter, sort and review the decisions behind the numbers."
      actions={
        <>
          <Button
            variant="secondary"
            size="sm"
            onClick={onExport}
            disabled={trades.length === 0}
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </Button>
          <Button variant="primary" size="sm" onClick={onAdd}>
            <Plus className="h-3.5 w-3.5" />
            Log trade
          </Button>
        </>
      }
    />
  )

  if (allTrades.length === 0) {
    return (
      <div>
        {header}
        <Card className="mt-6">
          <EmptyState
            icon={<BookOpen className="h-5 w-5" />}
            title={mode === 'demo' ? 'The demo journal is empty' : 'No trades logged'}
            description={
              mode === 'demo'
                ? 'Every sample trade has been removed. Open the demo menu to restore the sample set.'
                : 'Your journal is empty. Add your first execution to start the record.'
            }
            action={
              <Button variant="primary" onClick={onAdd}>
                <Plus className="h-3.5 w-3.5" />
                Log a trade
              </Button>
            }
          />
        </Card>
      </div>
    )
  }

  return (
    <div>
      {header}

      <div className="mt-6">
        <FilterBar
          filters={filters}
          setups={setups}
          resultCount={trades.length}
          totalCount={allTrades.length}
          onChange={onChangeFilters}
          onClear={onClearFilters}
        />
      </div>

      <Card className="mt-4 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[13.5px] font-medium tracking-[-0.01em] text-fog-100">
              Trade history
            </h2>
            <Badge tone="muted">{trades.length}</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[9.5px] uppercase tracking-[0.06em] text-fog-500">
            <span>
              Net{' '}
              <span className={cn('tnum', metrics.netR >= 0 ? 'text-mint' : 'text-coral')}>
                {formatR(metrics.netR)}
              </span>
            </span>
            <span>
              Win{' '}
              <span className="text-fog-300 tnum">{formatPercent(metrics.winRate, 1)}</span>
            </span>
            <span className="hidden sm:inline">
              Avg <span className="text-fog-300 tnum">{formatR(metrics.avgR)}</span>
            </span>
          </div>
        </div>

        <TradeTable
          trades={trades}
          pageSize={10}
          resetKey={JSON.stringify(filters)}
          onEdit={onEdit}
          onDelete={onDelete}
          emptyState={
            <EmptyState
              icon={<SlidersHorizontal className="h-5 w-5" />}
              title="No trades match these filters"
              description="Try a different pair, session or setup — or clear the filters to return to the full journal."
              action={
                <Button variant="primary" onClick={onClearFilters}>
                  Clear filters
                </Button>
              }
            />
          }
        />
      </Card>
    </div>
  )
}
