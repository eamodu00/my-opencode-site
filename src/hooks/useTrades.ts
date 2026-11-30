import { useCallback, useEffect, useState } from 'react'
import type { Trade, TradeDraft } from '../types'
import { generateDemoTrades } from '../lib/seed'
import {
  STORAGE_KEY,
  loadTrades,
  parseStoredTrades,
  saveTrades,
} from '../lib/storage'
import { uid } from '../lib/utils'

export function useTrades() {
  const [trades, setTrades] = useState<Trade[]>(() => loadTrades())
  const [storageError, setStorageError] = useState(false)

  useEffect(() => {
    setStorageError(!saveTrades(trades))
  }, [trades])

  // Keep multiple tabs in sync when the browser reports a storage change.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return
      const parsed = parseStoredTrades(event.newValue)
      if (parsed) setTrades(parsed)
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const addTrade = useCallback((draft: TradeDraft) => {
    const trade: Trade = {
      ...draft,
      id: uid(),
      createdAt: new Date().toISOString(),
    }
    setTrades((previous) => [trade, ...previous])
    return trade
  }, [])

  const updateTrade = useCallback((id: string, draft: TradeDraft) => {
    setTrades((previous) =>
      previous.map((trade) => (trade.id === id ? { ...trade, ...draft } : trade)),
    )
  }, [])

  const deleteTrade = useCallback((id: string) => {
    setTrades((previous) => previous.filter((trade) => trade.id !== id))
  }, [])

  const restoreDemo = useCallback(() => {
    const seed = Math.floor(Date.now() % 100_000)
    const demo = generateDemoTrades(seed)
    setTrades(demo)
    return demo
  }, [])

  return {
    trades,
    addTrade,
    updateTrade,
    deleteTrade,
    restoreDemo,
    storageError,
  }
}
