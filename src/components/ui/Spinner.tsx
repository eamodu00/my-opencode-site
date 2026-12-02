import { cn } from '../../lib/utils'

interface SpinnerProps {
  className?: string
  size?: number
}

export function Spinner({ className, size = 14 }: SpinnerProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block shrink-0 animate-spin-slow rounded-full border-2 border-current border-t-transparent opacity-80',
        className,
      )}
      style={{ width: size, height: size }}
    />
  )
}
