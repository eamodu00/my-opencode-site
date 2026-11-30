import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card } from '../ui/Card'
import { cn } from '../../lib/utils'

interface StatCardProps {
  label: string
  value: string
  sub: ReactNode
  icon: LucideIcon
  tone?: 'default' | 'positive' | 'negative'
  className?: string
  delay?: 1 | 2 | 3 | 4
}

export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  tone = 'default',
  className,
  delay = 1,
}: StatCardProps) {
  return (
    <Card
      className={cn(
        'group relative overflow-hidden p-5 transition-colors duration-300 hover:border-white/[0.11]',
        `animate-fade-up stagger-${delay}`,
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent" />
      <div className="pointer-events-none absolute -bottom-14 -right-8 h-28 w-28 rounded-full bg-acid/[0.05] blur-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative flex items-start justify-between gap-3">
        <span className="eyebrow">{label}</span>
        <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.025] text-fog-500 transition-colors duration-300 group-hover:border-acid/20 group-hover:text-acid">
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>

      <div
        className={cn(
          'relative mt-4 text-[29px] font-medium leading-none tracking-[-0.045em] tnum',
          tone === 'positive' && 'text-mint',
          tone === 'negative' && 'text-coral',
          tone === 'default' && 'text-fog-100',
        )}
      >
        {value}
      </div>

      <div className="relative mt-2.5 flex min-h-[16px] flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] leading-snug text-fog-500">
        {sub}
      </div>
    </Card>
  )
}
