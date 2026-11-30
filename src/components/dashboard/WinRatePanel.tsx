import type { Metrics } from '../../types'
import { Card } from '../ui/Card'
import { Donut } from '../charts/Donut'
import { formatPercent, formatR } from '../../lib/format'
import { cn } from '../../lib/utils'

const outcomeColors = {
  win: 'bg-mint',
  loss: 'bg-coral',
  breakeven: 'bg-fog-500',
}

export function WinRatePanel({ metrics }: { metrics: Metrics }) {
  const rows = [
    { key: 'win' as const, label: 'Wins', value: metrics.wins },
    { key: 'loss' as const, label: 'Losses', value: metrics.losses },
    { key: 'breakeven' as const, label: 'Breakeven', value: metrics.breakeven },
  ]

  const streakValue =
    metrics.currentStreak.type === 'none'
      ? '—'
      : `${metrics.currentStreak.count}${metrics.currentStreak.type === 'win' ? 'W' : 'L'}`

  return (
    <Card className="flex flex-col">
      <div className="flex items-start justify-between gap-3 px-5 pt-[18px]">
        <div>
          <h2 className="text-[13.5px] font-medium tracking-[-0.01em] text-fog-100">
            Win rate
          </h2>
          <p className="mt-0.5 text-[11px] text-fog-500">Outcome distribution</p>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-fog-500">
          {metrics.total} trades
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-5 px-5 pb-5 pt-4">
        <div className="flex items-center gap-4 sm:gap-5">
          <Donut value={metrics.winRate} size={116} stroke={8} />
          <div className="min-w-0 flex-1 space-y-3">
            {rows.map((row) => {
              const share = metrics.total > 0 ? (row.value / metrics.total) * 100 : 0
              return (
                <div key={row.key} className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', outcomeColors[row.key])} />
                    <span className="truncate text-[11.5px] text-fog-300">{row.label}</span>
                  </div>
                  <div className="flex shrink-0 items-baseline gap-1.5">
                    <span className="font-mono text-[11px] text-fog-200 tnum">{row.value}</span>
                    <span className="font-mono text-[9px] text-fog-500 tnum">
                      {formatPercent(share, 0)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-4">
          <div>
            <span className="eyebrow">Current streak</span>
            <div
              className={cn(
                'mt-1.5 text-[17px] font-medium tracking-[-0.02em] tnum',
                metrics.currentStreak.type === 'win'
                  ? 'text-mint'
                  : metrics.currentStreak.type === 'loss'
                    ? 'text-coral'
                    : 'text-fog-300',
              )}
            >
              {streakValue}
            </div>
          </div>
          <div>
            <span className="eyebrow">Best win run</span>
            <div className="mt-1.5 text-[17px] font-medium tracking-[-0.02em] text-fog-100 tnum">
              {metrics.maxWinStreak > 0 ? `${metrics.maxWinStreak}W` : '—'}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-white/[0.05] bg-white/[0.02] px-3 py-2">
          <span className="text-[10.5px] text-fog-500">Average win / loss</span>
          <span className="font-mono text-[10px] text-fog-300 tnum">
            {formatR(metrics.avgWinR)} / <span className="text-coral">{formatR(-metrics.avgLossR)}</span>
          </span>
        </div>
      </div>
    </Card>
  )
}
