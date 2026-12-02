import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface FieldProps {
  label: string
  htmlFor?: string
  hint?: ReactNode
  error?: string
  optional?: boolean
  className?: string
  children: ReactNode
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  optional,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={htmlFor}
          className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-fog-400"
        >
          {label}
          {optional ? (
            <span className="ml-1.5 normal-case tracking-normal text-fog-500">optional</span>
          ) : null}
        </label>
        {hint ? <span className="text-[10px] text-fog-500">{hint}</span> : null}
      </div>
      {children}
      {error ? (
        <p className="text-[11px] leading-snug text-coral" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
