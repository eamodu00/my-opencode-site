import type { Direction, Session, Trade } from '../types'
import { uid } from './utils'

interface PairSpec {
  symbol: string
  base: number
  decimals: number
  pip: number
}

const PAIR_UNIVERSE: PairSpec[] = [
  { symbol: 'EURUSD', base: 1.0864, decimals: 5, pip: 0.0001 },
  { symbol: 'EURUSD', base: 1.0864, decimals: 5, pip: 0.0001 },
  { symbol: 'EURUSD', base: 1.0864, decimals: 5, pip: 0.0001 },
  { symbol: 'GBPUSD', base: 1.2718, decimals: 5, pip: 0.0001 },
  { symbol: 'GBPUSD', base: 1.2718, decimals: 5, pip: 0.0001 },
  { symbol: 'USDJPY', base: 151.42, decimals: 3, pip: 0.01 },
  { symbol: 'USDJPY', base: 151.42, decimals: 3, pip: 0.01 },
  { symbol: 'XAUUSD', base: 2648.5, decimals: 2, pip: 0.1 },
  { symbol: 'XAUUSD', base: 2648.5, decimals: 2, pip: 0.1 },
  { symbol: 'AUDUSD', base: 0.6572, decimals: 5, pip: 0.0001 },
  { symbol: 'AUDUSD', base: 0.6572, decimals: 5, pip: 0.0001 },
  { symbol: 'USDCAD', base: 1.3642, decimals: 5, pip: 0.0001 },
  { symbol: 'NZDUSD', base: 0.6011, decimals: 5, pip: 0.0001 },
  { symbol: 'EURGBP', base: 0.8542, decimals: 5, pip: 0.0001 },
  { symbol: 'EURJPY', base: 164.52, decimals: 3, pip: 0.01 },
  { symbol: 'GBPJPY', base: 192.58, decimals: 3, pip: 0.01 },
]

const SETUPS = [
  'Break & Retest',
  'Break & Retest',
  'Break & Retest',
  'Liquidity Sweep',
  'Liquidity Sweep',
  'Liquidity Sweep',
  'Trend Continuation',
  'Trend Continuation',
  'Order Block',
  'Order Block',
  'Range Reversal',
  'Range Reversal',
  'News Momentum',
  'Opening Range',
]

const WIN_NOTES = [
  'Waited for the London sweep of the Asian low, then entered on the reclaim. Held above VWAP for the full extension.',
  'Clean break and retest of the H1 order block. Scaled out a third at 2R and let the runner work.',
  'Patience paid off — 15m close through the range high confirmed the shift. Managed to target.',
  'Textbook liquidity sweep into the weekly level. Best structure read of the week.',
  'Held through the pullback because the higher-timeframe bias was intact. Added on the retest.',
  'Partial at 1R, runner to 2.8R as the New York session extended the trend.',
  'Took profits into the London fix. No reason to overstay a clean move.',
  'Respected the plan: fixed risk, no interference, exit at the pre-marked level.',
]

const LOSS_NOTES = [
  'Chased the entry after the initial impulse. Poor execution — there was no retest to lean on.',
  'News spike took me out before the move continued. Risk was respected; outcome was noise.',
  'Took the trade against the higher-timeframe bias. Clear process error, not a market error.',
  'Setup never triggered cleanly and I forced it. The result reflects that.',
  'Tight stop got wicked, then price ran to target without me. Reassess stop placement next time.',
  'Session was choppy. Should have stood aside after the first stop.',
  'Entry was several pips late, which ruined the R multiple and left no room for error.',
  'Full stop. Nothing to do differently on execution — this one simply didn’t work.',
]

const BE_NOTES = [
  'Moved to breakeven after the first push stalled. Took the scratch and moved on.',
  'Momentum faded into the session close. Closed flat rather than let it turn into a loss.',
  'The setup invalidated before target. Cut it at entry — a good defensive decision.',
]

function mulberry32(seed: number) {
  let state = seed >>> 0
  return function random() {
    state += 0x6d2b79f5
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick<T>(items: T[], random: () => number): T {
  return items[Math.floor(random() * items.length)]
}

function roundTo(value: number, decimals: number) {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

function timeForSession(session: Session, random: () => number) {
  if (session === 'Asia') {
    return { hour: 2 + Math.floor(random() * 4), minute: Math.floor(random() * 60) }
  }
  if (session === 'London') {
    return { hour: 8 + Math.floor(random() * 3), minute: Math.floor(random() * 60) }
  }
  return { hour: 13 + Math.floor(random() * 3), minute: Math.floor(random() * 60) }
}

/**
 * Builds a deterministic, realistic demo journal covering roughly the last
 * 90 days. Prices are invented but internally consistent: every exit price
 * is derived from entry, stop distance and the intended R outcome, so all
 * displayed analytics are computed from the records themselves.
 */
export function generateDemoTrades(seed = 7): Trade[] {
  const random = mulberry32(seed)
  const trades: Trade[] = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const start = new Date(today)
  start.setDate(start.getDate() - 88)

  const end = new Date(today)
  end.setDate(end.getDate() - 1)

  const cursor = new Date(start)

  while (cursor <= end) {
    const weekday = cursor.getDay()
    if (weekday !== 0 && weekday !== 6) {
      const roll = random()
      const count = roll < 0.26 ? 0 : roll < 0.88 ? 1 : 2

      for (let n = 0; n < count; n += 1) {
        const pair = pick(PAIR_UNIVERSE, random)
        const direction: Direction = random() < 0.58 ? 'long' : 'short'
        const sign = direction === 'long' ? 1 : -1

        const sessionRoll = random()
        const session: Session =
          sessionRoll < 0.22 ? 'Asia' : sessionRoll < 0.62 ? 'London' : 'New York'
        const { hour, minute } = timeForSession(session, random)

        const tradeDate = new Date(cursor)
        tradeDate.setHours(hour, minute, 0, 0)

        const entry = roundTo(
          pair.base * (1 + (random() - 0.5) * 0.021),
          pair.decimals,
        )

        const stopPips =
          pair.symbol.includes('XAU')
            ? 30 + random() * 55
            : pair.symbol.includes('JPY')
              ? 12 + random() * 22
              : 8 + random() * 20
        const stopDistance = roundTo(stopPips * pair.pip, pair.decimals)
        const stop = roundTo(entry - sign * stopDistance, pair.decimals)

        const outcome = random()
        let r: number
        if (outcome < 0.53) {
          const targetR = pick([1.5, 2, 2.5, 3], random)
          r = Math.min(0.55 + Math.pow(random(), 1.35) * 2.75, targetR)
        } else if (outcome < 0.92) {
          r = random() < 0.1 ? -(1.02 + random() * 0.18) : -1
        } else {
          r = 0
        }

        const exit = roundTo(entry + sign * stopDistance * r, pair.decimals)
        const tpMultiple = pick([1.5, 2, 2.5, 3], random)
        const takeProfit = roundTo(
          entry + sign * stopDistance * tpMultiple,
          pair.decimals,
        )

        const riskAmount = pick([100, 125, 150, 175, 200, 225, 250, 300], random)
        const lots = Math.min(
          5,
          Math.max(0.01, Math.round((riskAmount / (stopPips * 10)) * 100) / 100),
        )

        const notes =
          r > 0.01
            ? pick(WIN_NOTES, random)
            : r < -0.01
              ? pick(LOSS_NOTES, random)
              : pick(BE_NOTES, random)

        trades.push({
          id: uid(),
          pair: pair.symbol,
          direction,
          entry,
          exit,
          stop,
          takeProfit,
          lots,
          riskAmount,
          session,
          setup: pick(SETUPS, random),
          date: tradeDate.toISOString(),
          notes,
          createdAt: tradeDate.toISOString(),
        })
      }
    }

    cursor.setDate(cursor.getDate() + 1)
  }

  // Guarantee a populated journal even in edge cases.
  if (trades.length < 30) {
    return generateDemoTrades(seed + 17)
  }

  return trades.sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  ).map((trade, i) => ({
    ...trade,
    id: `demo-${seed}-${i}-${trade.id.slice(0, 8)}`,
  }))
}

export const DEMO_SETUPS = [...new Set(SETUPS)]

export const COMMON_PAIRS = [
  'EURUSD',
  'GBPUSD',
  'USDJPY',
  'USDCHF',
  'AUDUSD',
  'NZDUSD',
  'USDCAD',
  'EURGBP',
  'EURJPY',
  'GBPJPY',
  'XAUUSD',
  'XAGUSD',
]
