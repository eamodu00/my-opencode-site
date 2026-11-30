import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

type Tone = 'positive' | 'negative' | 'neutral' | 'accent' | 'muted'

const tones: Record<Tone, string> = {
  positive: 'border-mint/20 bg-mint/[0.08] text-mint',
  negative: 'border-coral/20 bg-coral/[0.08] text-coral',
  neutral: 'border-white/[0.09] bg-white/[0.04] text-fog-200',
  accent: 'border-acid/25 bg-acid/[0.09] text-acid',
  muted: 'border-white/[0.05] bg-white/[0.02] text-fog-400',
}

interface BadgeProps {
  children: ReactNode
  tone?: Tone
  dot?: boolean
  className?: string
}

export function Badge({ children, tone = 'neutral', dot = false, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-1.5 py-[3px] font-mono text-[10px] font-medium uppercase leading-none tracking-[0.08em]',
        tones[tone],
        className,
      )}
    >
      {dot ? <span className="h-1 w-1 rounded-full bg-current" /> : null}
      {children}
    </span>
  )
}
