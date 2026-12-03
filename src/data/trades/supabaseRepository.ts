import type { PostgrestError } from '@supabase/supabase-js'
import type { Trade, TradeDraft } from '../../types'
import { getSupabase } from '../../lib/supabase/client'
import { draftToRow, rowToTrade, type TradeRow } from './mapper'
import { RepositoryError, type TradeRepository } from './types'

function toMessage(error: PostgrestError | null): string {
  if (!error) return 'The request did not complete.'

  if (error.code === '42501') {
    return 'Your session is not allowed to access this journal. Sign in again and retry.'
  }
  if (error.code === 'PGRST301' || error.code === 'PGRST302') {
    return 'Your session has expired. Sign in again to continue.'
  }
  if (error.message?.includes('Failed to fetch')) {
    return 'Could not reach the server. Check your connection and try again.'
  }
  return error.message || 'The request did not complete.'
}

/**
 * Personal journal, backed by Supabase. Every query is scoped to the signed-in
 * user and RLS enforces the same rule server-side, so a tampered client cannot
 * read or write another account's trades.
 */
export function createSupabaseTradeRepository(userId: string): TradeRepository {
  const supabase = getSupabase()
  const table = () => supabase.from('trades')

  const insertSelect = async (draft: TradeDraft): Promise<Trade> => {
    const { data, error } = await table()
      .insert(draftToRow(draft, userId))
      .select('*')
      .single()

    if (error) throw new RepositoryError(toMessage(error))
    return rowToTrade(data as TradeRow)
  }

  return {
    mode: 'journal',
    persistent: true,

    async list() {
      const { data, error } = await table()
        .select('*')
        .eq('user_id', userId)
        .order('traded_at', { ascending: false })

      if (error) throw new RepositoryError(toMessage(error))
      return ((data as TradeRow[] | null) ?? []).map(rowToTrade)
    },

    async create(draft: TradeDraft) {
      return insertSelect(draft)
    },

    async update(id: string, draft: TradeDraft) {
      const { data, error } = await table()
        .update(draftToRow(draft, userId))
        .eq('id', id)
        .eq('user_id', userId)
        .select('*')
        .single()

      if (error) throw new RepositoryError(toMessage(error))
      if (!data) throw new RepositoryError('That trade could not be found. It may have been deleted.')
      return rowToTrade(data as TradeRow)
    },

    async remove(id: string) {
      const { error } = await table().delete().eq('id', id).eq('user_id', userId)
      if (error) throw new RepositoryError(toMessage(error))
    },

    /**
     * One INSERT statement, so the migration is all-or-nothing: a failure
     * leaves the browser copy as the only record and nothing half-imported.
     */
    async importMany(drafts: TradeDraft[]) {
      if (drafts.length === 0) return 0

      const { data, error } = await table()
        .insert(drafts.map((draft) => draftToRow(draft, userId)))
        .select('id')

      if (error) throw new RepositoryError(toMessage(error))
      return data?.length ?? 0
    },
  }
}
