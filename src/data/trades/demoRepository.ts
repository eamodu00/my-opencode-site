import type { Trade, TradeDraft } from '../../types'
import { generateDemoTrades } from '../../lib/seed'
import { parseStoredTrades } from '../../lib/storage'
import { uid } from '../../lib/utils'
import { RepositoryError, type TradeRepository } from './types'

/**
 * Demo journal: a self-contained sample dataset.
 *
 * It lives in `sessionStorage`, so a visitor can add, edit and delete trades
 * and keep them across a refresh, but nothing survives the tab and nothing is
 * ever written to an account. Demo trade IDs keep the `demo-` prefix used by
 * the seed so a later import can tell them apart from personal records.
 */

export const DEMO_STORAGE_KEY = 'edgelog.demo.trades.v1'

function sessionStorageAvailable() {
  try {
    const probe = '__edgelog_probe__'
    window.sessionStorage.setItem(probe, '1')
    window.sessionStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

export function createDemoRepository(): TradeRepository {
  const persistent = typeof window !== 'undefined' && sessionStorageAvailable()
  let cache: Trade[] | null = null

  const persist = (trades: Trade[]) => {
    if (!persistent) return
    try {
      window.sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(trades))
    } catch {
      // Quota or privacy mode: keep working from the in-memory copy.
    }
  }

  const load = (): Trade[] => {
    if (cache) return cache

    if (persistent) {
      try {
        const parsed = parseStoredTrades(window.sessionStorage.getItem(DEMO_STORAGE_KEY))
        if (parsed && parsed.length > 0) {
          cache = parsed
          return cache
        }
      } catch {
        // Fall through to a fresh seed.
      }
    }

    cache = generateDemoTrades(7)
    persist(cache)
    return cache
  }

  const commit = (trades: Trade[]) => {
    cache = trades
    persist(trades)
    return trades
  }

  return {
    mode: 'demo',
    persistent,

    async list() {
      return load()
    },

    async create(draft: TradeDraft) {
      const trade: Trade = {
        ...draft,
        id: uid(),
        createdAt: new Date().toISOString(),
      }
      commit([trade, ...load()])
      return trade
    },

    async update(id: string, draft: TradeDraft) {
      const current = load()
      const existing = current.find((trade) => trade.id === id)
      if (!existing) throw new RepositoryError('That demo trade no longer exists.')

      const next: Trade = { ...existing, ...draft }
      commit(current.map((trade) => (trade.id === id ? next : trade)))
      return next
    },

    async remove(id: string) {
      commit(load().filter((trade) => trade.id !== id))
    },

    async reset() {
      const seed = Math.floor(Date.now() % 100_000)
      return commit(generateDemoTrades(seed))
    },
  }
}
