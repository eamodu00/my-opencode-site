import type { SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean
  'data-autofocus'?: boolean
}

export function Select({ className, invalid, children, ...props }: SelectProps) {
  return (
    <div className="relative">
      <select
        className={cn(
          'h-10 w-full appearance-none rounded-xl border border-white/[0.08] bg-ink-950/60 pl-3 pr-8 text-[13px] text-fog-100 outline-none transition-colors',
          'hover:border-white/[0.14] focus:border-acid/45 focus:bg-ink-950/80 focus:ring-2 focus:ring-acid/10',
          'disabled:cursor-not-allowed disabled:opacity-50',
          invalid ? 'border-coral/50' : '',
          className,
        )}
        aria-invalid={invalid || undefined}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-fog-500"
      />
    </div>
  )
}
