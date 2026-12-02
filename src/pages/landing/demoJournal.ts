import { generateDemoTrades } from '../../lib/seed'
import {
  computeDistribution,
  computeMetrics,
  computeMonthlyStats,
  computeSessionStats,
  computeSetupStats,
  enrichTrades,
} from '../../lib/tradeMath'

/**
 * The landing page only ever shows the sample journal, computed with the same
 * functions the product uses. Nothing here is invented or hardcoded.
 */
const trades = enrichTrades(generateDemoTrades(7))

const timestamps = trades.map((trade) => Date.parse(trade.date))
const spanDays = Math.max(
  1,
  Math.round((Math.max(...timestamps) - Math.min(...timestamps)) / 86_400_000),
)

export const demoJournal = {
  trades,
  metrics: computeMetrics(trades),
  setups: [...computeSetupStats(trades)].sort((a, b) => b.netR - a.netR),
  sessions: computeSessionStats(trades),
  months: computeMonthlyStats(trades, 4),
  distribution: computeDistribution(trades),
  spanDays,
}
