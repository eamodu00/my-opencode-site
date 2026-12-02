import type { CSSProperties, ElementType, ReactNode } from 'react'
import { useInView } from '../../hooks/useInView'
import { cn } from '../../lib/utils'

type RevealTag = 'div' | 'section' | 'article' | 'header' | 'footer' | 'li' | 'span'

interface RevealProps {
  children: ReactNode
  className?: string
  /** Stagger in milliseconds. */
  delay?: number
  as?: RevealTag
  threshold?: number
}

/**
 * Fades and lifts its children the first time they enter the viewport. Motion
 * is disabled for `prefers-reduced-motion` via the global CSS override.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as = 'div',
  threshold,
}: RevealProps) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold })
  const Tag = as as ElementType

  return (
    <Tag
      ref={ref}
      className={cn('reveal', className)}
      data-visible={inView ? 'true' : 'false'}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  )
}
