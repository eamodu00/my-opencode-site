import type { Direction, Session, Trade, TradeDraft } from '../../types'

/** Shape of `public.trades` as PostgREST returns it. */
export interface TradeRow {
  id: string
  user_id: string
  pair: string
  direction: Direction
  entry: number | string
  exit: number | string
  stop: number | string
  take_profit: number | string | null
  lots: number | string
  risk_amount: number | string
  session: Session
  setup: string
  notes: string
  traded_at: string
  created_at: string
  updated_at?: string
}

/** PostgREST returns `numeric` as a string to avoid precision loss. */
function toNumber(value: number | string): number {
  return typeof value === 'number' ? value : Number(value)
}

export function rowToTrade(row: TradeRow): Trade {
  return {
    id: row.id,
    pair: row.pair,
    direction: row.direction,
    entry: toNumber(row.entry),
    exit: toNumber(row.exit),
    stop: toNumber(row.stop),
    takeProfit: row.take_profit === null ? null : toNumber(row.take_profit),
    lots: toNumber(row.lots),
    riskAmount: toNumber(row.risk_amount),
    session: row.session,
    setup: row.setup,
    date: row.traded_at,
    notes: row.notes,
    createdAt: row.created_at,
  }
}

export function draftToRow(draft: TradeDraft, userId: string) {
  return {
    user_id: userId,
    pair: draft.pair,
    direction: draft.direction,
    entry: draft.entry,
    exit: draft.exit,
    stop: draft.stop,
    take_profit: draft.takeProfit,
    lots: draft.lots,
    risk_amount: draft.riskAmount,
    session: draft.session,
    setup: draft.setup,
    notes: draft.notes,
    traded_at: draft.date,
  }
}
