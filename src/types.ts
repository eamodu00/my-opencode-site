export type Direction = 'long' | 'short'
export type Session = 'Asia' | 'London' | 'New York'
export type TradeResult = 'win' | 'loss' | 'breakeven'
export type View = 'overview' | 'trades' | 'analytics'
export type Period = 'all' | '7d' | '30d' | '90d' | 'ytd'

export interface Trade {
  id: string
  pair: string
  direction: Direction
  entry: number
  exit: number
  stop: number
  takeProfit: number | null
  lots: number
  riskAmount: number
  session: Session
  setup: string
  date: string
  notes: string
  createdAt: string
}

export type TradeDraft = Omit<Trade, 'id' | 'createdAt'>

export interface TradeWithMetrics extends Trade {
  rMultiple: number
  pnl: number
  result: TradeResult
}

export interface TradeFilters {
  search: string
  direction: 'all' | Direction
  session: 'all' | Session
  setup: 'all' | string
  result: 'all' | TradeResult
  period: Period
}

export interface Metrics {
  total: number
  wins: number
  losses: number
  breakeven: number
  netR: number
  grossProfitR: number
  grossLossR: number
  winRate: number
  avgR: number
  avgWinR: number
  avgLossR: number
  profitFactor: number
  expectancy: number
  bestR: number
  worstR: number
  maxDrawdownR: number
  totalPnl: number
  avgRisk: number
  currentStreak: { type: 'win' | 'loss' | 'none'; count: number }
  maxWinStreak: number
}

export interface SessionStats {
  session: Session
  trades: number
  wins: number
  winRate: number
  netR: number
  avgR: number
}

export interface SetupStats {
  setup: string
  trades: number
  wins: number
  winRate: number
  netR: number
  avgR: number
}

export interface MonthlyStats {
  key: string
  label: string
  trades: number
  netR: number
}

export interface DistributionBucket {
  label: string
  shortLabel: string
  count: number
  tone: 'negative' | 'neutral' | 'positive'
}

export interface DayStats {
  label: string
  trades: number
  netR: number
  winRate: number
}
