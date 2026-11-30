import { formatPercent } from '../../lib/format'

interface DonutProps {
  value: number
  size?: number
  stroke?: number
  label?: string
}

export function Donut({ value, size = 124, stroke = 9, label = 'win rate' }: DonutProps) {
  const safeValue = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0))
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const dash = (safeValue / 100) * circumference

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.055)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#74dda4"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference - dash}`}
          className="transition-[stroke-dasharray] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[23px] font-medium leading-none tracking-[-0.04em] text-fog-100 tnum">
          {formatPercent(safeValue, 1)}
        </span>
        <span className="mt-1.5 font-mono text-[8.5px] uppercase tracking-[0.16em] text-fog-500">
          {label}
        </span>
      </div>
    </div>
  )
}
