import type { TradeWithMetrics } from '../types'
import { formatPrice } from './format'

const HEADERS = [
  'Date',
  'Pair',
  'Direction',
  'Session',
  'Setup',
  'Entry',
  'Stop',
  'Take Profit',
  'Exit',
  'Lots',
  'Risk (USD)',
  'R Multiple',
  'P&L (USD)',
  'Notes',
]

function escapeCell(value: string | number) {
  const text = String(value)
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function tradesToCsv(trades: TradeWithMetrics[]): string {
  const rows = trades.map((trade) =>
    [
      new Date(trade.date).toISOString(),
      trade.pair,
      trade.direction,
      trade.session,
      trade.setup,
      formatPrice(trade.entry, trade.pair),
      formatPrice(trade.stop, trade.pair),
      trade.takeProfit === null ? '' : formatPrice(trade.takeProfit, trade.pair),
      formatPrice(trade.exit, trade.pair),
      trade.lots.toFixed(2),
      trade.riskAmount.toFixed(2),
      trade.rMultiple.toFixed(4),
      trade.pnl.toFixed(2),
      trade.notes,
    ]
      .map(escapeCell)
      .join(','),
  )

  return [HEADERS.join(','), ...rows].join('\r\n')
}

export function downloadTradesCsv(trades: TradeWithMetrics[]) {
  const csv = `\uFEFF${tradesToCsv(trades)}`
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const date = new Date().toISOString().slice(0, 10)
  link.href = url
  link.download = `edgelog-trades-${date}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
