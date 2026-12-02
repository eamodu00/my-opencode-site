import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'
import { Spinner } from './Spinner'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'subtle'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm'

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-acid text-ink-950 font-semibold shadow-[0_1px_0_rgba(255,255,255,0.25)_inset,0_10px_30px_-14px_rgba(201,245,107,0.55)] hover:bg-acid-soft hover:shadow-[0_1px_0_rgba(255,255,255,0.3)_inset,0_14px_38px_-14px_rgba(201,245,107,0.62)] active:bg-acid-dim',
  secondary:
    'border border-white/[0.09] bg-white/[0.035] text-fog-100 hover:border-white/[0.18] hover:bg-white/[0.065]',
  ghost: 'text-fog-300 hover:bg-white/[0.055] hover:text-fog-100',
  danger:
    'border border-coral/25 bg-coral/[0.08] text-coral hover:border-coral/40 hover:bg-coral/[0.14]',
  subtle:
    'border border-white/[0.05] bg-ink-800 text-fog-200 hover:bg-ink-700 hover:text-fog-100',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-xs',
  md: 'h-10 gap-2 rounded-xl px-4 text-[13px]',
  lg: 'h-11 gap-2 rounded-xl px-5 text-sm',
  icon: 'h-10 w-10 rounded-xl',
  'icon-sm': 'h-8 w-8 rounded-lg',
}

/** Shared surface styles so router links can look like buttons. */
export function buttonClasses({
  variant = 'secondary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
} = {}) {
  return cn(
    'inline-flex select-none items-center justify-center whitespace-nowrap font-medium',
    'transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acid/50 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950',
    'active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45',
    variants[variant],
    sizes[size],
    className,
  )
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Shows a spinner and blocks interaction while an async action runs. */
  loading?: boolean
}

export function Button({
  className,
  variant = 'secondary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {loading ? <Spinner size={size === 'sm' ? 12 : 14} /> : null}
      {children}
    </button>
  )
}
