import type { Metrics } from '../../types'
import { Card } from '../ui/Card'
import {
  formatMoneyPlain,
  formatProfitFactor,
  formatR,
} from '../../lib/format'

export function RiskProfile({ metrics }: { metrics: Metrics }) {
  const rows = [
    {
      label: 'Max drawdown',
      value: formatR(-metrics.maxDrawdownR),
      tone: metrics.maxDrawdownR > 0 ? 'negative' : 'neutral',
    },
    {
      label: 'Best trade',
      value: formatR(metrics.bestR),
      tone: metrics.bestR > 0 ? 'positive' : 'neutral',
    },
    {
      label: 'Worst trade',
      value: formatR(metrics.worstR),
      tone: metrics.worstR < 0 ? 'negative' : 'neutral',
    },
    {
      label: 'Avg win',
      value: formatR(metrics.avgWinR),
      tone: 'positive',
    },
    {
      label: 'Avg loss',
      value: formatR(-metrics.avgLossR),
      tone: 'negative',
    },
    {
      label: 'Avg risk',
      value: formatMoneyPlain(metrics.avgRisk),
      tone: 'neutral',
    },
  ] as const

  const grossTotal = metrics.grossProfitR + metrics.grossLossR
  const profitShare = grossTotal > 0 ? (metrics.grossProfitR / grossTotal) * 100 : 50

  return (
    <Card className="flex flex-col">
      <div className="px-5 pt-[18px]">
        <h2 className="text-[13.5px] font-medium tracking-[-0.01em] text-fog-100">
          Risk profile
        </h2>
        <p className="mt-0.5 text-[11px] text-fog-500">Exposure and trade quality</p>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-3">
        <div className="flex items-end justify-between border-b border-white/[0.06] pb-3">
          <span className="eyebrow">Profit factor</span>
          <span className="text-[24px] font-medium leading-none tracking-[-0.04em] text-fog-100 tnum">
            {formatProfitFactor(metrics.profitFactor)}
          </span>
        </div>

        <div className="mt-3 space-y-2">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3">
              <span className="text-[11px] text-fog-500">{row.label}</span>
              <span
                className={
                  row.tone === 'positive'
                    ? 'font-mono text-[10.5px] text-mint tnum'
                    : row.tone === 'negative'
                      ? 'font-mono text-[10.5px] text-coral tnum'
                      : 'font-mono text-[10.5px] text-fog-300 tnum'
                }
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-auto border-t border-white/[0.06] pt-3">
          <div className="flex items-center justify-between font-mono text-[9px]">
            <span className="text-mint">{formatR(metrics.grossProfitR)} gross</span>
            <span className="text-coral">{formatR(-metrics.grossLossR)}</span>
          </div>
          <div className="mt-1.5 flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-ink-700">
            {metrics.grossProfitR > 0 ? (
              <div
                className="h-full rounded-full bg-mint/80"
                style={{
                  width: metrics.grossLossR > 0 ? `${Math.max(2, profitShare)}%` : '100%',
                }}
              />
            ) : null}
            {metrics.grossLossR > 0 ? (
              <div className="h-full flex-1 rounded-full bg-coral/70" />
            ) : null}
            {metrics.grossProfitR === 0 && metrics.grossLossR === 0 ? (
              <div className="h-full w-full rounded-full bg-ink-600" />
            ) : null}
          </div>
        </div>
      </div>
    </Card>
  )
}
