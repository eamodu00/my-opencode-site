import type { ReactNode } from 'react'
import { Card } from './Card'
import { cn } from '../../lib/utils'

interface ChartCardProps {
  title: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}

export function ChartCard({
  title,
  subtitle,
  action,
  children,
  className,
  bodyClassName,
}: ChartCardProps) {
  return (
    <Card className={cn('flex flex-col', className)}>
      <div className="flex items-start justify-between gap-4 px-5 pt-[18px] sm:px-5">
        <div className="min-w-0">
          <h2 className="text-[13.5px] font-medium tracking-[-0.01em] text-fog-100">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-0.5 text-[11px] leading-relaxed text-fog-500">{subtitle}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className={cn('min-h-0 flex-1 px-2 pb-2 pt-2 sm:px-3', bodyClassName)}>
        {children}
      </div>
    </Card>
  )
}
