import type {
  DayStats,
  Direction,
  DistributionBucket,
  MonthlyStats,
  Session,
  SessionStats,
  SetupStats,
  Trade,
  TradeResult,
  TradeWithMetrics,
  Metrics,
} from '../types'
import { formatMonth } from './format'

type PriceShape = Pick<Trade, 'direction' | 'entry' | 'exit' | 'stop'>

/** R multiple derived from the recorded prices — the single source of truth. */
export function calculateR(trade: PriceShape): number {
  const risk = Math.abs(trade.entry - trade.stop)
  if (!Number.isFinite(risk) || risk === 0) return 0
  const reward =
    trade.direction === 'long' ? trade.exit - trade.entry : trade.entry - trade.exit
  if (!Number.isFinite(reward)) return 0
  return reward / risk
}

export function resultFromR(r: number): TradeResult {
  if (r > 0.01) return 'win'
  if (r < -0.01) return 'loss'
  return 'breakeven'
}

export function enrichTrade(trade: Trade): TradeWithMetrics {
  const rMultiple = calculateR(trade)
  return {
    ...trade,
    rMultiple,
    pnl: rMultiple * trade.riskAmount,
    result: resultFromR(rMultiple),
  }
}

export function enrichTrades(trades: Trade[]): TradeWithMetrics[] {
  return trades.map(enrichTrade)
}

export function sortByDateAsc(trades: TradeWithMetrics[]): TradeWithMetrics[] {
  return [...trades].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  )
}

export function sortByDateDesc(trades: TradeWithMetrics[]): TradeWithMetrics[] {
  return [...trades].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )
}

const emptyMetrics = (): Metrics => ({
  total: 0,
  wins: 0,
  losses: 0,
  breakeven: 0,
  netR: 0,
  grossProfitR: 0,
  grossLossR: 0,
  winRate: 0,
  avgR: 0,
  avgWinR: 0,
  avgLossR: 0,
  profitFactor: 0,
  expectancy: 0,
  bestR: 0,
  worstR: 0,
  maxDrawdownR: 0,
  totalPnl: 0,
  avgRisk: 0,
  currentStreak: { type: 'none', count: 0 },
  maxWinStreak: 0,
})

export function computeMetrics(trades: TradeWithMetrics[]): Metrics {
  if (trades.length === 0) return emptyMetrics()

  const chronological = sortByDateAsc(trades)
  const wins = trades.filter((t) => t.result === 'win')
  const losses = trades.filter((t) => t.result === 'loss')
  const breakeven = trades.filter((t) => t.result === 'breakeven')

  const netR = trades.reduce((sum, t) => sum + t.rMultiple, 0)
  const grossProfitR = wins.reduce((sum, t) => sum + t.rMultiple, 0)
  const grossLossR = Math.abs(losses.reduce((sum, t) => sum + t.rMultiple, 0))
  const totalPnl = trades.reduce((sum, t) => sum + t.pnl, 0)
  const totalRisk = trades.reduce((sum, t) => sum + t.riskAmount, 0)

  // Peak-to-trough drawdown of the cumulative R curve, starting from zero.
  let cumulative = 0
  let peak = 0
  let maxDrawdownR = 0
  for (const trade of chronological) {
    cumulative += trade.rMultiple
    peak = Math.max(peak, cumulative)
    maxDrawdownR = Math.max(maxDrawdownR, peak - cumulative)
  }

  // Current streak, ignoring breakeven scratches.
  let currentStreak: Metrics['currentStreak'] = { type: 'none', count: 0 }
  for (let i = chronological.length - 1; i >= 0; i -= 1) {
    const result = chronological[i].result
    if (result === 'breakeven') continue
    if (currentStreak.type === 'none') {
      currentStreak = { type: result, count: 1 }
    } else if (result === currentStreak.type) {
      currentStreak = { ...currentStreak, count: currentStreak.count + 1 }
    } else {
      break
    }
  }

  let maxWinStreak = 0
  let run = 0
  for (const trade of chronological) {
    if (trade.result === 'win') {
      run += 1
      maxWinStreak = Math.max(maxWinStreak, run)
    } else if (trade.result === 'loss') {
      run = 0
    }
  }

  const bestR = Math.max(...trades.map((t) => t.rMultiple))
  const worstR = Math.min(...trades.map((t) => t.rMultiple))

  return {
    total: trades.length,
    wins: wins.length,
    losses: losses.length,
    breakeven: breakeven.length,
    netR,
    grossProfitR,
    grossLossR,
    winRate: (wins.length / trades.length) * 100,
    avgR: netR / trades.length,
    avgWinR: wins.length > 0 ? grossProfitR / wins.length : 0,
    avgLossR: losses.length > 0 ? grossLossR / losses.length : 0,
    profitFactor:
      grossLossR > 0
        ? grossProfitR / grossLossR
        : grossProfitR > 0
          ? Number.POSITIVE_INFINITY
          : 0,
    expectancy: netR / trades.length,
    bestR,
    worstR,
    maxDrawdownR,
    totalPnl,
    avgRisk: totalRisk / trades.length,
    currentStreak,
    maxWinStreak,
  }
}

export const SESSIONS: Session[] = ['Asia', 'London', 'New York']

export function computeSessionStats(trades: TradeWithMetrics[]): SessionStats[] {
  return SESSIONS.map((session) => {
    const subset = trades.filter((t) => t.session === session)
    const wins = subset.filter((t) => t.result === 'win').length
    const netR = subset.reduce((sum, t) => sum + t.rMultiple, 0)
    return {
      session,
      trades: subset.length,
      wins,
      winRate: subset.length ? (wins / subset.length) * 100 : 0,
      netR,
      avgR: subset.length ? netR / subset.length : 0,
    }
  }).filter((s) => s.trades > 0)
}

export function computeSetupStats(trades: TradeWithMetrics[]): SetupStats[] {
  const groups = new Map<string, TradeWithMetrics[]>()
  for (const trade of trades) {
    const list = groups.get(trade.setup) ?? []
    list.push(trade)
    groups.set(trade.setup, list)
  }

  return [...groups.entries()]
    .map(([setup, subset]) => {
      const wins = subset.filter((t) => t.result === 'win').length
      const netR = subset.reduce((sum, t) => sum + t.rMultiple, 0)
      return {
        setup,
        trades: subset.length,
        wins,
        winRate: (wins / subset.length) * 100,
        netR,
        avgR: netR / subset.length,
      }
    })
    .sort((a, b) => b.netR - a.netR)
}

export function computeMonthlyStats(
  trades: TradeWithMetrics[],
  limit = 6,
): MonthlyStats[] {
  const groups = new Map<string, { date: Date; trades: TradeWithMetrics[] }>()
  for (const trade of trades) {
    const date = new Date(trade.date)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    const group = groups.get(key)
    if (group) {
      group.trades.push(trade)
    } else {
      groups.set(key, { date: new Date(date.getFullYear(), date.getMonth(), 1), trades: [trade] })
    }
  }

  return [...groups.entries()]
    .sort((a, b) => a[1].date.getTime() - b[1].date.getTime())
    .slice(-limit)
    .map(([key, group]) => ({
      key,
      label: formatMonth(group.date),
      trades: group.trades.length,
      netR: group.trades.reduce((sum, t) => sum + t.rMultiple, 0),
    }))
}

export function computeDayStats(trades: TradeWithMetrics[]): DayStats[] {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  return days.map((label, index) => {
    // getDay(): 0 Sun ... 6 Sat. Map Mon-Fri.
    const subset = trades.filter((t) => {
      const day = new Date(t.date).getDay()
      return day === index + 1
    })
    const wins = subset.filter((t) => t.result === 'win').length
    return {
      label,
      trades: subset.length,
      netR: subset.reduce((sum, t) => sum + t.rMultiple, 0),
      winRate: subset.length ? (wins / subset.length) * 100 : 0,
    }
  })
}

export function computeDistribution(trades: TradeWithMetrics[]): DistributionBucket[] {
  const buckets: DistributionBucket[] = [
    { label: 'Below -1R', shortLabel: '<-1', count: 0, tone: 'negative' },
    { label: '-1R to 0R', shortLabel: '-1–0', count: 0, tone: 'negative' },
    { label: '0R to 1R', shortLabel: '0–1', count: 0, tone: 'neutral' },
    { label: '1R to 2R', shortLabel: '1–2', count: 0, tone: 'positive' },
    { label: '2R to 3R', shortLabel: '2–3', count: 0, tone: 'positive' },
    { label: '3R and above', shortLabel: '3+', count: 0, tone: 'positive' },
  ]

  for (const trade of trades) {
    const r = trade.rMultiple
    let index = 5
    if (r < -1) index = 0
    else if (r < 0) index = 1
    else if (r < 1) index = 2
    else if (r < 2) index = 3
    else if (r < 3) index = 4
    buckets[index].count += 1
  }

  return buckets
}

export interface EquityPoint {
  value: number
  date: string
  trade?: TradeWithMetrics
  label: string
}

export function buildEquitySeries(trades: TradeWithMetrics[]): EquityPoint[] {
  const sorted = sortByDateAsc(trades)
  if (sorted.length === 0) return []

  const points: EquityPoint[] = []
  const first = new Date(sorted[0].date)
  const start = new Date(first.getTime() - 24 * 60 * 60 * 1000)
  points.push({ value: 0, date: start.toISOString(), label: 'Start' })

  let cumulative = 0
  for (const trade of sorted) {
    cumulative += trade.rMultiple
    points.push({
      value: cumulative,
      date: trade.date,
      trade,
      label: trade.pair,
    })
  }

  return points
}

export function directionLabel(direction: Direction) {
  return direction === 'long' ? 'Long' : 'Short'
}
