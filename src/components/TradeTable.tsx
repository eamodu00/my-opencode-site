import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
} from 'lucide-react'
import type { TradeWithMetrics } from '../types'
import {
  formatMoney,
  formatPrice,
  formatR,
  formatShortDate,
  formatTime,
} from '../lib/format'
import { cn, formatPair } from '../lib/utils'
import { Button } from './ui/Button'

type SortKey = 'date' | 'pair' | 'rMultiple' | 'pnl' | 'riskAmount'
type SortDirection = 'asc' | 'desc'

interface SortState {
  key: SortKey
  direction: SortDirection
}

interface TradeTableProps {
  trades: TradeWithMetrics[]
  onEdit?: (trade: TradeWithMetrics) => void
  onDelete?: (trade: TradeWithMetrics) => void
  compact?: boolean
  pageSize?: number
  resetKey?: string
  emptyState?: ReactNode
}

function DirectionLabel({ direction }: { direction: TradeWithMetrics['direction'] }) {
  const long = direction === 'long'
  const Icon = long ? ArrowUpRight : ArrowDownRight
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.06em]',
        long ? 'text-mint' : 'text-coral',
      )}
    >
      <Icon className="h-3 w-3" />
      {long ? 'Long' : 'Short'}
    </span>
  )
}

function SortHeader({
  label,
  sortKey,
  sort,
  onSort,
  align = 'left',
  className,
}: {
  label: string
  sortKey: SortKey
  sort: SortState
  onSort: (key: SortKey) => void
  align?: 'left' | 'right'
  className?: string
}) {
  const active = sort.key === sortKey
  const Icon = active ? (sort.direction === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown
  return (
    <th
      scope="col"
      aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={cn('px-4 py-2.5', className)}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn(
          'group inline-flex items-center gap-1 font-mono text-[9px] font-medium uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acid/40',
          active ? 'text-fog-200' : 'text-fog-500 hover:text-fog-300',
          align === 'right' && 'w-full justify-end',
        )}
      >
        {label}
        <Icon
          className={cn(
            'h-2.5 w-2.5 transition-opacity',
            active ? 'text-acid' : 'opacity-0 group-hover:opacity-60',
          )}
        />
      </button>
    </th>
  )
}

export function TradeTable({
  trades,
  onEdit,
  onDelete,
  compact = false,
  pageSize,
  resetKey,
  emptyState,
}: TradeTableProps) {
  const [sort, setSort] = useState<SortState>({ key: 'date', direction: 'desc' })
  const [page, setPage] = useState(1)
  const size = compact ? (pageSize ?? 6) : (pageSize ?? 8)
  const showActions = Boolean(onEdit || onDelete)

  const sorted = useMemo(() => {
    const list = [...trades]
    list.sort((a, b) => {
      let result = 0
      switch (sort.key) {
        case 'date':
          result = new Date(a.date).getTime() - new Date(b.date).getTime()
          break
        case 'pair':
          result = a.pair.localeCompare(b.pair)
          break
        case 'rMultiple':
          result = a.rMultiple - b.rMultiple
          break
        case 'pnl':
          result = a.pnl - b.pnl
          break
        case 'riskAmount':
          result = a.riskAmount - b.riskAmount
          break
      }
      return sort.direction === 'asc' ? result : -result
    })
    return list
  }, [sort, trades])

  const totalPages = Math.max(1, Math.ceil(sorted.length / size))
  const startIndex = compact ? 0 : (page - 1) * size
  const pageTrades = compact ? sorted.slice(0, size) : sorted.slice(startIndex, startIndex + size)

  useEffect(() => {
    setPage(1)
  }, [resetKey, sort.key, sort.direction, size])

  useEffect(() => {
    setPage((current) => Math.min(current, totalPages))
  }, [totalPages])

  const toggleSort = (key: SortKey) => {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : {
            key,
            direction: key === 'date' || key === 'rMultiple' || key === 'pnl' ? 'desc' : 'asc',
          },
    )
  }

  if (trades.length === 0) {
    return <>{emptyState ?? null}</>
  }

  const actions = (trade: TradeWithMetrics, alwaysVisible = false) =>
    showActions ? (
      <div
        className={cn(
          'flex items-center gap-0.5',
          !alwaysVisible &&
            'md:opacity-0 md:transition-opacity md:duration-200 md:group-hover:opacity-100 md:group-focus-within:opacity-100',
        )}
      >
        {onEdit ? (
          <button
            type="button"
            onClick={() => onEdit(trade)}
            aria-label={`Edit ${formatPair(trade.pair)} trade`}
            className="flex h-7 w-7 items-center justify-center rounded-md text-fog-500 transition-colors hover:bg-white/[0.06] hover:text-fog-100"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        ) : null}
        {onDelete ? (
          <button
            type="button"
            onClick={() => onDelete(trade)}
            aria-label={`Delete ${formatPair(trade.pair)} trade`}
            className="flex h-7 w-7 items-center justify-center rounded-md text-fog-500 transition-colors hover:bg-coral/10 hover:text-coral"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
    ) : null

  return (
    <div>
      {/* Desktop / tablet table */}
      <div className="hidden overflow-x-auto md:block">
        <table
          className={cn('w-full border-collapse text-left', compact ? 'min-w-[440px]' : 'min-w-[880px]')}
        >
          <thead>
            <tr className="border-b border-white/[0.06] bg-white/[0.015]">
              <SortHeader label="Date" sortKey="date" sort={sort} onSort={toggleSort} />
              <SortHeader label="Pair" sortKey="pair" sort={sort} onSort={toggleSort} />
              {compact ? null : <th scope="col" className="px-4 py-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-fog-500">Side</th>}
              {compact ? null : <th scope="col" className="px-4 py-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-fog-500">Setup</th>}
              {compact ? null : <th scope="col" className="px-4 py-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-fog-500">Session</th>}
              {compact ? null : <th scope="col" className="px-4 py-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-fog-500">Entry → Exit</th>}
              <SortHeader label="R" sortKey="rMultiple" sort={sort} onSort={toggleSort} align="right" />
              <SortHeader label="P&L" sortKey="pnl" sort={sort} onSort={toggleSort} align="right" />
              {showActions ? (
                <th
                  scope="col"
                  className={cn('px-4 py-2.5', compact ? 'w-14' : 'w-20')}
                />
              ) : null}
            </tr>
          </thead>
          <tbody>
            {pageTrades.map((trade) => (
              <tr
                key={trade.id}
                className="group border-b border-white/[0.04] transition-colors last:border-0 hover:bg-white/[0.022]"
              >
                <td className="whitespace-nowrap px-4 py-3">
                  <div className="text-[11.5px] text-fog-200">{formatShortDate(trade.date)}</div>
                  <div className="mt-0.5 font-mono text-[9px] text-fog-500">{formatTime(trade.date)}</div>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-medium tracking-[-0.01em] text-fog-100">
                      {formatPair(trade.pair)}
                    </span>
                    {compact ? <DirectionLabel direction={trade.direction} /> : null}
                  </div>
                  {compact ? (
                    <div className="mt-0.5 text-[9.5px] text-fog-500">{trade.setup}</div>
                  ) : null}
                </td>
                {compact ? null : (
                  <td className="whitespace-nowrap px-4 py-3">
                    <DirectionLabel direction={trade.direction} />
                  </td>
                )}
                {compact ? null : (
                  <td className="max-w-[170px] truncate px-4 py-3 text-[11.5px] text-fog-300">
                    {trade.setup}
                  </td>
                )}
                {compact ? null : (
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[9.5px] uppercase tracking-[0.04em] text-fog-400">
                    {trade.session}
                  </td>
                )}
                {compact ? null : (
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[10px] text-fog-400 tnum">
                    {formatPrice(trade.entry, trade.pair)}
                    <span className="mx-1.5 text-fog-600">→</span>
                    {formatPrice(trade.exit, trade.pair)}
                  </td>
                )}
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <span
                    className={cn(
                      'font-mono text-[11.5px] font-medium tnum',
                      trade.rMultiple > 0.01
                        ? 'text-mint'
                        : trade.rMultiple < -0.01
                          ? 'text-coral'
                          : 'text-fog-400',
                    )}
                  >
                    {formatR(trade.rMultiple)}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <span className="font-mono text-[10.5px] text-fog-400 tnum">
                    {formatMoney(trade.pnl)}
                  </span>
                </td>
                {showActions ? (
                  <td className="px-4 py-3">
                    <div className="flex justify-end">{actions(trade, compact)}</div>
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="divide-y divide-white/[0.05] md:hidden">
        {pageTrades.map((trade) => (
          <div key={trade.id} className="group px-4 py-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] font-medium text-fog-100">
                    {formatPair(trade.pair)}
                  </span>
                  <DirectionLabel direction={trade.direction} />
                </div>
                <div className="mt-1 font-mono text-[9.5px] text-fog-500">
                  {formatShortDate(trade.date)} · {formatTime(trade.date)} · {trade.session}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div
                  className={cn(
                    'font-mono text-[12px] font-medium tnum',
                    trade.rMultiple > 0.01
                      ? 'text-mint'
                      : trade.rMultiple < -0.01
                        ? 'text-coral'
                        : 'text-fog-400',
                  )}
                >
                  {formatR(trade.rMultiple)}
                </div>
                <div className="mt-0.5 font-mono text-[9.5px] text-fog-500 tnum">
                  {formatMoney(trade.pnl)}
                </div>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="truncate text-[10px] text-fog-500">{trade.setup}</span>
              {actions(trade, true)}
            </div>
          </div>
        ))}
      </div>

      {compact ? null : (
        <div className="flex flex-col gap-3 border-t border-white/[0.06] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[10px] text-fog-500">
            Showing {sorted.length === 0 ? 0 : startIndex + 1}–
            {Math.min(startIndex + size, sorted.length)} of {sorted.length}
          </p>
          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <span className="px-1 font-mono text-[10px] text-fog-400 tnum">
              Page {page} / {totalPages}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={page >= totalPages}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              aria-label="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
