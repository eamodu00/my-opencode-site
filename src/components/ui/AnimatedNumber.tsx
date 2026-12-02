import { useAnimatedNumber } from '../../hooks/useAnimatedNumber'
import { cn } from '../../lib/utils'

interface AnimatedNumberProps {
  value: number
  /** Receives the in-flight value; keep formatting cheap. */
  format?: (value: number) => string
  duration?: number
  enabled?: boolean
  className?: string
}

export function AnimatedNumber({
  value,
  format = (current) => current.toFixed(0),
  duration,
  enabled,
  className,
}: AnimatedNumberProps) {
  const display = useAnimatedNumber(value, { duration, enabled })

  return (
    <span className={cn('tnum', className)}>
      {Number.isFinite(value) ? format(display) : format(value)}
    </span>
  )
}
