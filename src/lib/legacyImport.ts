import type { Trade } from '../types'
import { isTrade, STORAGE_KEY } from './storage'

/**
 * The standalone build kept trades in localStorage under `STORAGE_KEY`. That
 * copy is never read, uploaded or deleted without the user asking for it.
 * This module only reports what is there and records an explicit import.
 */
export const LEGACY_MARKER_KEY = 'edgelog.legacy-import.v1'

export interface LegacyImportMarker {
  userId: string
  count: number
  importedAt: string
}

export interface LegacySnapshot {
  trades: Trade[]
  count: number
  firstDate: string
  lastDate: string
}

export function readLegacySnapshot(): LegacySnapshot | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) return null

    // Import only what we fully understand. One malformed record and we back
    // off rather than silently dropping part of someone's journal.
    if (!parsed.every(isTrade)) return null

    const trades = parsed as Trade[]
    const dates = trades.map((trade) => trade.date).sort()

    return {
      trades,
      count: trades.length,
      firstDate: dates[0],
      lastDate: dates[dates.length - 1],
    }
  } catch {
    return null
  }
}

export function readLegacyMarker(): LegacyImportMarker | null {
  try {
    const raw = window.localStorage.getItem(LEGACY_MARKER_KEY)
    if (!raw) return null

    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null

    const marker = parsed as Record<string, unknown>
    if (
      typeof marker.userId !== 'string' ||
      typeof marker.count !== 'number' ||
      typeof marker.importedAt !== 'string' ||
      Number.isNaN(Date.parse(marker.importedAt))
    ) {
      return null
    }

    return {
      userId: marker.userId,
      count: marker.count,
      importedAt: marker.importedAt,
    }
  } catch {
    return null
  }
}

export function writeLegacyMarker(marker: LegacyImportMarker): void {
  try {
    window.localStorage.setItem(LEGACY_MARKER_KEY, JSON.stringify(marker))
  } catch {
    // Losing the marker only means the prompt may reappear; never fail an import.
  }
}

/** Only call after the user explicitly asks to delete the browser copy. */
export function removeLegacyTrades(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing else to do; the copy simply stays.
  }
}
