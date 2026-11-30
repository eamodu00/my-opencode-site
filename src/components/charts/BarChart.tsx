import { useMemo, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { useElementWidth } from '../../hooks/useElementWidth'
import { decimalsForStep, niceTicks } from '../../lib/chartScale'
import { formatRAbs } from '../../lib/format'
import { clamp } from '../../lib/utils'

const MINT = '#74dda4'
const CORAL = '#f0816f'

export interface BarDatum {
  label: string
  value: number
  meta?: string
  tone?: 'positive' | 'negative' | 'neutral'
}

interface BarChartProps {
  data: BarDatum[]
  height?: number
  valueFormatter?: (value: number) => string
  axisFormatter?: (value: number) => string
  colorFor?: (datum: BarDatum, index: number) => string
  baseline?: 'zero' | 'bottom'
  showValues?: boolean
  emptyLabel?: string
  ariaLabel?: string
}

const PAD = { top: 18, right: 10, bottom: 22, left: 34 }

export function BarChart({
  data,
  height = 220,
  valueFormatter = (value) => formatRAbs(value, 2),
  axisFormatter,
  colorFor,
  baseline = 'zero',
  showValues = false,
  emptyLabel = 'No data for this period',
  ariaLabel,
}: BarChartProps) {
  const [containerRef, width] = useElementWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)

  const chart = useMemo(() => {
    if (width === 0 || data.length === 0) return null

    const innerW = Math.max(1, width - PAD.left - PAD.right)
    const innerH = Math.max(1, height - PAD.top - PAD.bottom)
    const values = data.map((datum) => datum.value)
    const maxPos = Math.max(0, ...values)
    const maxNeg = Math.max(0, ...values.map((value) => -value))

    let min = 0
    let max = 1
    if (baseline === 'bottom') {
      min = 0
      max = maxPos > 0 ? maxPos * 1.14 : 1
    } else {
      const range = maxPos + maxNeg
      if (range === 0) {
        max = 1
        min = 0
      } else {
        max = maxPos + range * 0.08
        min = -maxNeg - range * 0.08
      }
    }

    const span = max - min || 1
    const y = (value: number) => PAD.top + (1 - (value - min) / span) * innerH
    const zeroY = baseline === 'bottom' ? PAD.top + innerH : y(0)
    const slot = innerW / data.length
    const barWidth = Math.min(38, Math.max(6, slot * 0.46))

    const bars = data.map((datum, index) => ({
      ...datum,
      index,
      x: PAD.left + index * slot + (slot - barWidth) / 2,
      centerX: PAD.left + (index + 0.5) * slot,
      width: barWidth,
      y: datum.value >= 0 ? y(datum.value) : zeroY,
      barHeight: Math.max(2, Math.abs(y(datum.value) - zeroY)),
      color:
        colorFor?.(datum, index) ??
        (datum.tone === 'negative'
          ? CORAL
          : datum.tone === 'neutral'
            ? '#6b7686'
            : datum.value >= 0
              ? MINT
              : CORAL),
    }))

    const tickValues = niceTicks(min, max, Math.max(4, Math.round(innerH / 34)))
    const tickStep = tickValues.length > 1 ? tickValues[1] - tickValues[0] : 1
    const tickDecimals = decimalsForStep(tickStep)

    return {
      innerW,
      innerH,
      min,
      max,
      y,
      zeroY,
      bars,
      slot,
      tickValues,
      tickDecimals,
    }
  }, [baseline, colorFor, data, height, width])

  const active = chart && hover !== null ? chart.bars[hover] : null

  const handlePointer = (event: ReactPointerEvent<SVGRectElement>) => {
    if (!chart || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const pointerX = event.clientX - rect.left
    const ratio = (pointerX - PAD.left) / chart.innerW
    setHover(clamp(Math.floor(ratio * data.length), 0, data.length - 1))
  }

  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-dashed border-white/[0.08]"
        style={{ height }}
      >
        <p className="text-[11.5px] text-fog-500">{emptyLabel}</p>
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
          aria-label={ariaLabel ?? 'Bar chart'}
          className="overflow-visible"
        >
          {chart.tickValues.map((tick, index) => {
            const tickY = chart.y(tick)
            return (
              <g key={`${tick}-${index}`}>
                <line
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={tickY}
                  y2={tickY}
                  stroke={
                    Math.abs(tick) < 0.0001
                      ? 'rgba(255,255,255,0.13)'
                      : 'rgba(255,255,255,0.05)'
                  }
                  strokeWidth={1}
                  strokeDasharray={Math.abs(tick) < 0.0001 ? '3 4' : undefined}
                />
                <text
                  x={PAD.left - 8}
                  y={tickY + 3}
                  textAnchor="end"
                  className="fill-fog-500 font-mono"
                  fontSize={9}
                >
                  {axisFormatter
                    ? axisFormatter(tick)
                    : formatRAbs(tick, chart.tickDecimals)}
                </text>
              </g>
            )
          })}

          {chart.bars.map((bar) => (
            <g key={bar.label}>
              <rect
                x={bar.x}
                y={bar.y}
                width={bar.width}
                height={bar.barHeight}
                rx={3}
                fill={bar.color}
                opacity={active && active.index !== bar.index ? 0.55 : 0.95}
                className="transition-opacity duration-150"
              />
              {showValues ? (
                <text
                  x={bar.centerX}
                  y={
                    bar.value >= 0
                      ? Math.min(bar.y - 6, height - PAD.bottom - 4)
                      : bar.y + bar.barHeight + 11
                  }
                  textAnchor="middle"
                  className="fill-fog-400 font-mono"
                  fontSize={9}
                >
                  {valueFormatter(bar.value)}
                </text>
              ) : null}
              <text
                x={bar.centerX}
                y={height - 5}
                textAnchor="middle"
                className="fill-fog-500 font-mono"
                fontSize={9}
              >
                {bar.label}
              </text>
            </g>
          ))}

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
          className="pointer-events-none absolute z-20 w-[148px] rounded-lg border border-white/[0.1] bg-ink-850/95 p-2.5 shadow-float backdrop-blur-md"
          style={{
            left: clamp(active.centerX - 74, 4, Math.max(4, width - 152)),
            top: 2,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-fog-500">
              {active.label}
            </span>
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: active.color }}
            />
          </div>
          <div className="mt-1.5 text-[16px] font-medium tracking-[-0.02em] text-fog-100 tnum">
            {valueFormatter(active.value)}
          </div>
          {active.meta ? (
            <div className="mt-1 border-t border-white/[0.07] pt-1.5 text-[10px] text-fog-500">
              {active.meta}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
