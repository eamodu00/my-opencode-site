import type { Period, TradeFilters, TradeWithMetrics } from '../types'
import { formatPair } from './utils'

export const PERIOD_OPTIONS: { value: Period; label: string }[] = [
  { value: 'all', label: 'All time' },
  { value: '7d', label: '7D' },
  { value: '30d', label: '30D' },
  { value: '90d', label: '90D' },
  { value: 'ytd', label: 'YTD' },
]

export const defaultFilters: TradeFilters = {
  search: '',
  direction: 'all',
  session: 'all',
  setup: 'all',
  result: 'all',
  period: 'all',
}

export function periodStart(period: Period, now = new Date()): Date | null {
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)

  switch (period) {
    case '7d':
      start.setDate(start.getDate() - 6)
      return start
    case '30d':
      start.setDate(start.getDate() - 29)
      return start
    case '90d':
      start.setDate(start.getDate() - 89)
      return start
    case 'ytd':
      return new Date(now.getFullYear(), 0, 1)
    case 'all':
    default:
      return null
  }
}

export function filterTrades(
  trades: TradeWithMetrics[],
  filters: TradeFilters,
  now = new Date(),
): TradeWithMetrics[] {
  const start = periodStart(filters.period, now)
  const needle = filters.search.trim().toLowerCase()

  return trades.filter((trade) => {
    if (start && new Date(trade.date).getTime() < start.getTime()) return false
    if (filters.direction !== 'all' && trade.direction !== filters.direction) return false
    if (filters.session !== 'all' && trade.session !== filters.session) return false
    if (filters.setup !== 'all' && trade.setup !== filters.setup) return false
    if (filters.result !== 'all' && trade.result !== filters.result) return false

    if (needle) {
      const haystack = [
        trade.pair,
        formatPair(trade.pair),
        trade.setup,
        trade.session,
        trade.direction,
        trade.notes,
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(needle)) return false
    }

    return true
  })
}

export function filtersAreActive(filters: TradeFilters): boolean {
  return (
    filters.search.trim() !== '' ||
    filters.direction !== 'all' ||
    filters.session !== 'all' ||
    filters.setup !== 'all' ||
    filters.result !== 'all' ||
    filters.period !== 'all'
  )
}

export function countActiveFilters(filters: TradeFilters): number {
  let count = 0
  if (filters.search.trim()) count += 1
  if (filters.direction !== 'all') count += 1
  if (filters.session !== 'all') count += 1
  if (filters.setup !== 'all') count += 1
  if (filters.result !== 'all') count += 1
  if (filters.period !== 'all') count += 1
  return count
}

export function periodLabel(period: Period): string {
  return PERIOD_OPTIONS.find((option) => option.value === period)?.label ?? 'All time'
}
