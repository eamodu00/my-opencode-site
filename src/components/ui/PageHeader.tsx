import type { ReactNode } from 'react'

interface PageHeaderProps {
  eyebrow: string
  title: string
  description: string
  actions?: ReactNode
}

export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="animate-fade-up">
        <div className="flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-acid shadow-[0_0_10px_rgba(201,245,107,0.7)]" />
          <span className="eyebrow">{eyebrow}</span>
        </div>
        <h1 className="mt-2 text-[27px] font-semibold leading-none tracking-[-0.035em] text-fog-100 sm:text-[32px]">
          {title}
        </h1>
        <p className="mt-2.5 max-w-2xl text-[13px] leading-relaxed text-fog-400">
          {description}
        </p>
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2 animate-fade-up stagger-1">
          {actions}
        </div>
      ) : null}
    </header>
  )
}
