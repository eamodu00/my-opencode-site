import type { InputHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
  prefix?: string
  suffix?: string
}

export function Input({
  className,
  invalid,
  prefix,
  suffix,
  ...props
}: InputProps) {
  return (
    <div className="relative">
      {prefix ? (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-fog-500">
          {prefix}
        </span>
      ) : null}
      <input
        className={cn(
          'h-10 w-full rounded-xl border border-white/[0.08] bg-ink-950/60 px-3 text-[13px] text-fog-100 shadow-[0_1px_0_rgba(255,255,255,0.02)_inset] outline-none transition-colors placeholder:text-fog-500',
          'hover:border-white/[0.14] focus:border-acid/45 focus:bg-ink-950/80 focus:ring-2 focus:ring-acid/10',
          'disabled:cursor-not-allowed disabled:opacity-50',
          prefix ? 'pl-7' : '',
          suffix ? 'pr-10' : '',
          invalid ? 'border-coral/50 focus:border-coral/60 focus:ring-coral/10' : '',
          className,
        )}
        aria-invalid={invalid || undefined}
        {...props}
      />
      {suffix ? (
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] uppercase tracking-wide text-fog-500">
          {suffix}
        </span>
      ) : null}
    </div>
  )
}
