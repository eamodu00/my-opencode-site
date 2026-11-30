import { useMemo } from 'react'
import type { TradeWithMetrics } from '../../types'
import { computeDistribution } from '../../lib/tradeMath'
import { BarChart } from './BarChart'

const toneColors = {
  negative: '#f0816f',
  neutral: '#6b7686',
  positive: '#74dda4',
}

interface DistributionChartProps {
  trades: TradeWithMetrics[]
  height?: number
}

export function DistributionChart({ trades, height = 196 }: DistributionChartProps) {
  const buckets = useMemo(() => computeDistribution(trades), [trades])
  const total = trades.length
  const top = buckets.reduce(
    (best, bucket) => (bucket.count > best.count ? bucket : best),
    buckets[0],
  )

  const data = buckets.map((bucket) => ({
    label: bucket.shortLabel,
    value: bucket.count,
    tone: bucket.tone,
    meta: `${bucket.label} · ${total > 0 ? ((bucket.count / total) * 100).toFixed(0) : 0}% of trades`,
  }))

  return (
    <div>
      <BarChart
        data={data}
        height={height}
        baseline="bottom"
        showValues
        valueFormatter={(value) => `${value}`}
        axisFormatter={(value) => `${Math.round(value)}`}
        colorFor={(datum) => toneColors[datum.tone ?? 'neutral']}
        ariaLabel="Distribution of trade outcomes in R multiples"
      />
      <div className="flex items-center justify-between gap-3 border-t border-white/[0.05] px-3 pb-1 pt-2.5">
        <span className="text-[10px] text-fog-500">Most common outcome</span>
        <span className="font-mono text-[10px] text-fog-300 tnum">
          {total > 0 ? `${top.label} · ${top.count}` : '—'}
        </span>
      </div>
    </div>
  )
}
