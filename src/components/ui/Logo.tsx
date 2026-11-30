import { cn } from '../../lib/utils'

interface LogoProps {
  className?: string
  compact?: boolean
}

export function Logo({ className, compact = false }: LogoProps) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[9px] border border-acid/20 bg-acid/[0.06]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(201,245,107,0.18),transparent_70%)]" />
        <svg viewBox="0 0 20 20" aria-hidden className="relative h-4 w-4">
          <path
            d="M3.5 15.5V4.5h8.2v2.7H6.5v1.5h4.3v2.6H6.5v1.5h5.2v2.7H3.5Z"
            fill="currentColor"
            className="text-acid"
          />
          <path
            d="M14.2 4.5h2.3L13 15.5h-2.3l3.5-11Z"
            fill="currentColor"
            className="text-acid/45"
          />
        </svg>
      </div>
      {compact ? null : (
        <div className="leading-none">
          <div className="text-[13px] font-semibold tracking-[0.17em] text-fog-100">
            EDGELOG
          </div>
          <div className="mt-1 font-mono text-[8px] uppercase tracking-[0.24em] text-fog-500">
            Forex journal
          </div>
        </div>
      )}
    </div>
  )
}
