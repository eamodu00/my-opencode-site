import type { Session, Trade } from '../types'

export const STORAGE_KEY = 'edgelog.trades.v1'

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

const SESSIONS: Session[] = ['Asia', 'London', 'New York']

export function isTrade(value: unknown): value is Trade {
  if (!value || typeof value !== 'object') return false
  const trade = value as Record<string, unknown>

  return (
    typeof trade.id === 'string' &&
    typeof trade.pair === 'string' &&
    (trade.direction === 'long' || trade.direction === 'short') &&
    isFiniteNumber(trade.entry) &&
    isFiniteNumber(trade.exit) &&
    isFiniteNumber(trade.stop) &&
    (trade.takeProfit === null || isFiniteNumber(trade.takeProfit)) &&
    isFiniteNumber(trade.lots) &&
    isFiniteNumber(trade.riskAmount) &&
    typeof trade.session === 'string' &&
    SESSIONS.includes(trade.session as Session) &&
    typeof trade.setup === 'string' &&
    typeof trade.date === 'string' &&
    !Number.isNaN(Date.parse(trade.date)) &&
    typeof trade.notes === 'string' &&
    typeof trade.createdAt === 'string'
  )
}

export function parseStoredTrades(raw: string | null): Trade[] | null {
  if (raw === null) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return null
    if (!parsed.every(isTrade)) return null
    return parsed
  } catch {
    return null
  }
}
