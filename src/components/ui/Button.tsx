import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'subtle'
type Size = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm'

const variants: Record<Variant, string> = {
  primary:
    'bg-acid text-ink-950 font-semibold shadow-[0_1px_0_rgba(255,255,255,0.25)_inset,0_10px_30px_-14px_rgba(201,245,107,0.55)] hover:bg-acid-soft active:bg-acid-dim',
  secondary:
    'border border-white/[0.09] bg-white/[0.035] text-fog-100 hover:border-white/[0.16] hover:bg-white/[0.06]',
  ghost:
    'text-fog-300 hover:bg-white/[0.055] hover:text-fog-100',
  danger:
    'border border-coral/25 bg-coral/[0.08] text-coral hover:border-coral/40 hover:bg-coral/[0.14]',
  subtle:
    'bg-ink-800 text-fog-200 hover:bg-ink-700 hover:text-fog-100 border border-white/[0.05]',
}

const sizes: Record<Size, string> = {
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-xs',
  md: 'h-10 gap-2 rounded-xl px-4 text-[13px]',
  lg: 'h-11 gap-2 rounded-xl px-5 text-sm',
  icon: 'h-10 w-10 rounded-xl',
  'icon-sm': 'h-8 w-8 rounded-lg',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

export function Button({
  className,
  variant = 'secondary',
  size = 'md',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex select-none items-center justify-center whitespace-nowrap font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acid/50 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950',
        'active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  )
}
