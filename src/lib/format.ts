import { priceDecimals } from './utils'

const moneyFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
})

const moneyPreciseFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const numberFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

const shortDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
})

const timeFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
})

const monthFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: '2-digit',
})

/** +2.40R / -1.00R / 0.00R */
export function formatR(value: number, decimals = 2) {
  const safe = Number.isFinite(value) ? value : 0
  const sign = safe > 0 ? '+' : ''
  return `${sign}${safe.toFixed(decimals)}R`
}

/** Same as formatR, but without a plus sign (for axes and table headers). */
export function formatRAbs(value: number, decimals = 2) {
  const safe = Number.isFinite(value) ? value : 0
  return `${safe.toFixed(decimals)}R`
}

export function formatMoney(value: number, precise = false) {
  const safe = Number.isFinite(value) ? value : 0
  const sign = safe > 0 ? '+' : safe < 0 ? '-' : ''
  const body = precise
    ? moneyPreciseFormatter.format(Math.abs(safe))
    : moneyFormatter.format(Math.abs(safe))
  return `${sign}$${body}`
}

export function formatMoneyPlain(value: number) {
  const safe = Number.isFinite(value) ? value : 0
  return `$${moneyFormatter.format(Math.abs(safe))}`
}

export function formatPercent(value: number, decimals = 1) {
  const safe = Number.isFinite(value) ? value : 0
  return `${safe.toFixed(decimals)}%`
}

export function formatNumber(value: number) {
  return numberFormatter.format(Number.isFinite(value) ? value : 0)
}

export function formatProfitFactor(value: number) {
  if (!Number.isFinite(value)) return '∞'
  return value.toFixed(2)
}

export function formatDate(iso: string) {
  return dateFormatter.format(new Date(iso))
}

export function formatShortDate(iso: string) {
  return shortDateFormatter.format(new Date(iso))
}

export function formatTime(iso: string) {
  return timeFormatter.format(new Date(iso))
}

export function formatMonth(date: Date) {
  return monthFormatter.format(date)
}

export function formatPrice(price: number, pair: string) {
  if (!Number.isFinite(price)) return '—'
  return price.toFixed(priceDecimals(pair))
}

export function formatPips(value: number) {
  return `${value.toFixed(1)} pips`
}

export function formatRisk(value: number) {
  return formatMoneyPlain(value)
}
