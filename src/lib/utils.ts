import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

/** "EURUSD" -> "EUR/USD", "XAUUSD" -> "XAU/USD" */
export function formatPair(pair: string) {
  const clean = pair.replace(/[^A-Za-z0-9]/g, '').toUpperCase()
  if (clean.length === 6) return `${clean.slice(0, 3)}/${clean.slice(3)}`
  if (clean.length > 3) return `${clean.slice(0, clean.length - 3)}/${clean.slice(-3)}`
  return clean
}

export function priceDecimals(pair: string) {
  const clean = pair.toUpperCase()
  if (clean.includes('JPY')) return 3
  if (clean.includes('XAU') || clean.includes('XAG')) return 2
  if (clean.includes('US30') || clean.includes('NAS') || clean.includes('SPX')) return 1
  return 5
}

export function pipSize(pair: string) {
  const clean = pair.toUpperCase()
  if (clean.includes('JPY')) return 0.01
  if (clean.includes('XAU')) return 0.1
  if (clean.includes('XAG')) return 0.01
  return 0.0001
}

export function uid() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `trade-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

/** Local datetime string for <input type="datetime-local"> */
export function toDateTimeInput(date: Date) {
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

export function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName.toLowerCase()
  return (
    tag === 'input' ||
    tag === 'textarea' ||
    tag === 'select' ||
    target.isContentEditable
  )
}
