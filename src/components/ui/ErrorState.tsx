import type { ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Button } from './Button'

interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
  action?: ReactNode
  className?: string
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-start gap-4 rounded-2xl border border-coral/20 bg-coral/[0.045] p-6 sm:p-8',
        className,
      )}
      role="alert"
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-coral/25 bg-coral/[0.08]">
        <AlertTriangle className="h-4 w-4 text-coral" />
      </div>
      <div className="max-w-md">
        <h2 className="text-[15px] font-medium tracking-[-0.01em] text-fog-100">{title}</h2>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-fog-400">{message}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {onRetry ? (
          <Button size="sm" variant="secondary" onClick={onRetry}>
            Try again
          </Button>
        ) : null}
        {action}
      </div>
    </div>
  )
}
