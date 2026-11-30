import type { TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
}

export function Textarea({ className, invalid, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        'w-full resize-none rounded-xl border border-white/[0.08] bg-ink-950/60 px-3 py-2.5 text-[13px] leading-relaxed text-fog-100 outline-none transition-colors placeholder:text-fog-500',
        'hover:border-white/[0.14] focus:border-acid/45 focus:bg-ink-950/80 focus:ring-2 focus:ring-acid/10',
        invalid ? 'border-coral/50' : '',
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  )
}
