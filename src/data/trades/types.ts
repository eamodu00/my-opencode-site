import type { Trade, TradeDraft } from '../../types'

export type JournalMode = 'demo' | 'journal'

/**
 * The journal never talks to storage directly. Every surface (demo, personal)
 * implements the same small contract, so the views, metrics and form stay
 * identical while the source of truth changes.
 */
export interface TradeRepository {
  readonly mode: JournalMode
  /** False when the browser blocks persistence; the journal still works in memory. */
  readonly persistent: boolean
  list(): Promise<Trade[]>
  create(draft: TradeDraft): Promise<Trade>
  update(id: string, draft: TradeDraft): Promise<Trade>
  remove(id: string): Promise<void>
  /** Bulk write used by the explicit legacy-browser migration. */
  importMany?(drafts: TradeDraft[]): Promise<number>
  /** Demo only: replace the journal with a fresh sample set. */
  reset?(): Promise<Trade[]>
}

export class RepositoryError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'RepositoryError'
  }
}
