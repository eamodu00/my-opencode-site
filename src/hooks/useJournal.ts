import { useCallback, useEffect, useState } from 'react'
import type { Trade, TradeDraft } from '../types'
import type { TradeRepository } from '../data/trades/types'

export type JournalStatus = 'loading' | 'ready' | 'error'

function describe(error: unknown) {
  if (error instanceof Error && error.message) return error.message
  return 'Something went wrong while loading your journal.'
}

/**
 * Loads a journal from any repository and exposes optimistic-free mutations:
 * the repository write completes first, then state updates, so the UI never
 * shows a trade that was not actually saved.
 */
export function useJournal(repository: TradeRepository) {
  const [trades, setTrades] = useState<Trade[]>([])
  const [status, setStatus] = useState<JournalStatus>('loading')
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setStatus('loading')
    setError(null)
    try {
      const next = await repository.list()
      setTrades(next)
      setStatus('ready')
    } catch (cause) {
      setError(describe(cause))
      setStatus('error')
    }
  }, [repository])

  useEffect(() => {
    void load()
  }, [load])

  const addTrade = useCallback(
    async (draft: TradeDraft) => {
      const trade = await repository.create(draft)
      setTrades((previous) => [trade, ...previous])
      return trade
    },
    [repository],
  )

  const updateTrade = useCallback(
    async (id: string, draft: TradeDraft) => {
      const trade = await repository.update(id, draft)
      setTrades((previous) => previous.map((item) => (item.id === id ? trade : item)))
      return trade
    },
    [repository],
  )

  const deleteTrade = useCallback(
    async (id: string) => {
      await repository.remove(id)
      setTrades((previous) => previous.filter((item) => item.id !== id))
    },
    [repository],
  )

  const resetDemo = useCallback(async () => {
    if (!repository.reset) return []
    const next = await repository.reset()
    setTrades(next)
    return next
  }, [repository])

  return {
    trades,
    status,
    error,
    reload: load,
    addTrade,
    updateTrade,
    deleteTrade,
    resetDemo,
    canReset: Boolean(repository.reset),
    persistent: repository.persistent,
  }
}
