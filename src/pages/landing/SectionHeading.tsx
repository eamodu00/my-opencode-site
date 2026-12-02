import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { Reveal } from '../../components/ui/Reveal'

interface SectionHeadingProps {
  index?: string
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  className?: string
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  align = 'left',
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'max-w-2xl',
        align === 'center' && 'mx-auto text-center',
        className,
      )}
    >
      <Reveal>
        <div
          className={cn(
            'flex items-center gap-3',
            align === 'center' && 'justify-center',
          )}
        >
          {index ? (
            <span className="font-mono text-[10px] tracking-[0.16em] text-acid/70">{index}</span>
          ) : null}
          <span className="h-px w-6 bg-white/15" />
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-fog-400">
            {eyebrow}
          </span>
        </div>
      </Reveal>

      <Reveal delay={70}>
        <h2 className="mt-5 font-display text-[clamp(1.9rem,3.4vw,3rem)] font-medium leading-[1.06] tracking-[-0.035em] text-fog-100">
          {title}
        </h2>
      </Reveal>

      {description ? (
        <Reveal delay={140}>
          <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-fog-400 sm:text-[14.5px]">
            {description}
          </p>
        </Reveal>
      ) : null}
    </div>
  )
}
