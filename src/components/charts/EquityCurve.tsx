import { useId, useMemo, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { TradeWithMetrics } from '../../types'
import { useElementWidth } from '../../hooks/useElementWidth'
import { buildEquitySeries } from '../../lib/tradeMath'
import { decimalsForStep, niceTicks } from '../../lib/chartScale'
import { formatR, formatRAbs, formatShortDate } from '../../lib/format'
import { formatPair } from '../../lib/utils'

const ACID = '#c9f56b'
const MINT = '#74dda4'
const CORAL = '#f0816f'
const GRID = 'rgba(255,255,255,0.055)'

interface EquityCurveProps {
  trades: TradeWithMetrics[]
  height?: number
}

const PAD = { top: 16, right: 14, bottom: 24, left: 42 }

export function EquityCurve({ trades, height = 280 }: EquityCurveProps) {
  const [containerRef, width] = useElementWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const gradientId = `equity-fill-${useId().replace(/:/g, '')}`
  const clipId = `equity-clip-${useId().replace(/:/g, '')}`

  const series = useMemo(() => buildEquitySeries(trades), [trades])

  const chart = useMemo(() => {
    if (width === 0 || series.length === 0) return null

    const innerW = Math.max(1, width - PAD.left - PAD.right)
    const innerH = Math.max(1, height - PAD.top - PAD.bottom)
    const values = series.map((point) => point.value)
    const rawMin = Math.min(0, ...values)
    const rawMax = Math.max(0, ...values)
    const rawRange = rawMax - rawMin
    const pad = Math.max(rawRange * 0.12, 0.6)

    const min = rawMin < 0 ? rawMin - pad : -pad * 0.4
    const max = rawMax > 0 ? rawMax + pad : pad * 0.4
    const range = max - min || 1

    const x = (index: number) =>
      PAD.left + (series.length === 1 ? innerW / 2 : (index / (series.length - 1)) * innerW)
    const y = (value: number) => PAD.top + (1 - (value - min) / range) * innerH

    const points = series.map((point, index) => ({
      ...point,
      x: x(index),
      y: y(point.value),
    }))

    const linePath = points
      .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(2)},${point.y.toFixed(2)}`)
      .join(' ')
    const zeroY = y(0)
    const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(2)},${zeroY.toFixed(
      2,
    )} L${points[0].x.toFixed(2)},${zeroY.toFixed(2)} Z`

    const targetTicks = Math.max(4, Math.round(innerH / 36))
    const ticks = niceTicks(min, max, targetTicks)
    const tickStep = ticks.length > 1 ? ticks[1] - ticks[0] : 1
    const tickDecimals = decimalsForStep(tickStep)
    const labelIndices = [...new Set([0, Math.floor((series.length - 1) / 2), series.length - 1])]

    return {
      points,
      linePath,
      areaPath,
      zeroY,
      ticks,
      tickDecimals,
      labelIndices,
      innerW,
      innerH,
      min,
      max,
    }
  }, [height, series, width])

  const active = chart && hover !== null ? chart.points[hover] : null

  const handlePointer = (event: ReactPointerEvent<SVGRectElement>) => {
    if (!chart || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const pointerX = event.clientX - rect.left
    const ratio = (pointerX - PAD.left) / chart.innerW
    const index = Math.round(Math.max(0, Math.min(1, ratio)) * (chart.points.length - 1))
    setHover(index)
  }

  if (series.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-dashed border-white/[0.08] text-center"
        style={{ height }}
      >
        <div>
          <p className="text-[12px] font-medium text-fog-300">No trades in this period</p>
          <p className="mt-1 text-[11px] text-fog-500">
            Adjust the filters or log a trade to see your equity curve.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="relative w-full" style={{ height }}>
      {width > 0 && chart ? (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`Cumulative R equity curve across ${trades.length} trades`}
          className="overflow-visible"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={ACID} stopOpacity="0.26" />
              <stop offset="65%" stopColor={ACID} stopOpacity="0.06" />
              <stop offset="100%" stopColor={ACID} stopOpacity="0" />
            </linearGradient>
            <clipPath id={clipId}>
              <rect
                x={PAD.left}
                y={PAD.top}
                width={chart.innerW}
                height={chart.innerH}
                rx={2}
              />
            </clipPath>
          </defs>

          {chart.ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={PAD.left}
                x2={width - PAD.right}
                y1={chart.points[0] ? PAD.top + (1 - (tick - chart.min) / (chart.max - chart.min)) * chart.innerH : 0}
                y2={chart.points[0] ? PAD.top + (1 - (tick - chart.min) / (chart.max - chart.min)) * chart.innerH : 0}
                stroke={GRID}
                strokeWidth={1}
              />
              <text
                x={PAD.left - 8}
                y={
                  PAD.top +
                  (1 - (tick - chart.min) / (chart.max - chart.min)) * chart.innerH +
                  3
                }
                textAnchor="end"
                className="fill-fog-500 font-mono"
                fontSize={9}
              >
                {formatRAbs(tick, chart.tickDecimals)}
              </text>
            </g>
          ))}

          <line
            x1={PAD.left}
            x2={width - PAD.right}
            y1={chart.zeroY}
            y2={chart.zeroY}
            stroke="rgba(255,255,255,0.16)"
            strokeWidth={1}
            strokeDasharray="3 4"
          />

          <g clipPath={`url(#${clipId})`}>
            <path d={chart.areaPath} fill={`url(#${gradientId})`} />
            <path
              d={chart.linePath}
              fill="none"
              stroke={ACID}
              strokeWidth={1.8}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </g>

          {chart.labelIndices.map((index) => {
            const point = chart.points[index]
            return (
              <text
                key={index}
                x={point.x}
                y={height - 5}
                textAnchor={index === 0 ? 'start' : index === series.length - 1 ? 'end' : 'middle'}
                className="fill-fog-500 font-mono"
                fontSize={9}
              >
                {formatShortDate(point.date)}
              </text>
            )
          })}

          {active ? (
            <g pointerEvents="none">
              <line
                x1={active.x}
                x2={active.x}
                y1={PAD.top}
                y2={height - PAD.bottom}
                stroke="rgba(201,245,107,0.32)"
                strokeWidth={1}
                strokeDasharray="3 3"
              />
              <circle cx={active.x} cy={active.y} r={9} fill={ACID} opacity={0.1} />
              <circle
                cx={active.x}
                cy={active.y}
                r={3.5}
                fill={active.value >= 0 ? ACID : CORAL}
                stroke="#07080a"
                strokeWidth={2}
              />
            </g>
          ) : (
            <g pointerEvents="none">
              <circle
                cx={chart.points[chart.points.length - 1].x}
                cy={chart.points[chart.points.length - 1].y}
                r={8}
                fill={ACID}
                opacity={0.12}
              />
              <circle
                cx={chart.points[chart.points.length - 1].x}
                cy={chart.points[chart.points.length - 1].y}
                r={3.5}
                fill={ACID}
                stroke="#07080a"
                strokeWidth={2}
              />
            </g>
          )}

          <rect
            x={PAD.left}
            y={PAD.top}
            width={chart.innerW}
            height={chart.innerH}
            fill="transparent"
            onPointerMove={handlePointer}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
      ) : null}

      {active ? (
        <div
          className="pointer-events-none absolute z-20 w-[172px] rounded-lg border border-white/[0.1] bg-ink-850/95 p-2.5 shadow-float backdrop-blur-md"
          style={{
            left: Math.min(
              Math.max(active.x - 86, 4),
              Math.max(4, width - 176),
            ),
            top: Math.max(4, Math.min(active.y - 84, height - 92)),
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-fog-500">
              {active.trade ? formatShortDate(active.date) : 'Journal start'}
            </span>
            <span className="h-1 w-1 rounded-full bg-acid" />
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-[17px] font-medium tracking-[-0.02em] text-fog-100 tnum">
              {formatR(active.value)}
            </span>
            <span className="font-mono text-[9px] uppercase tracking-wide text-fog-500">
              cum.
            </span>
          </div>
          {active.trade ? (
            <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-1.5">
              <span className="text-[10.5px] text-fog-300">
                {formatPair(active.trade.pair)}
                <span className="ml-1 text-fog-500">{active.trade.direction}</span>
              </span>
              <span
                className="font-mono text-[10.5px] tnum"
                style={{ color: active.trade.rMultiple >= 0 ? MINT : CORAL }}
              >
                {formatR(active.trade.rMultiple)}
              </span>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
