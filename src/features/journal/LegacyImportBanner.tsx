import { useState } from 'react'
import { Archive } from 'lucide-react'
import type { TradeDraft } from '../../types'
import type { TradeRepository } from '../../data/trades/types'
import { formatDate } from '../../lib/format'
import {
  readLegacyMarker,
  readLegacySnapshot,
  removeLegacyTrades,
  writeLegacyMarker,
  type LegacyImportMarker,
  type LegacySnapshot,
} from '../../lib/legacyImport'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { useToast } from '../../components/ui/Toast'

interface LegacyImportBannerProps {
  repository: TradeRepository
  userId: string
  onImported: () => void
}

function toDraft(trade: LegacySnapshot['trades'][number]): TradeDraft {
  return {
    pair: trade.pair,
    direction: trade.direction,
    entry: trade.entry,
    exit: trade.exit,
    stop: trade.stop,
    takeProfit: trade.takeProfit,
    lots: trade.lots,
    riskAmount: trade.riskAmount,
    session: trade.session,
    setup: trade.setup,
    notes: trade.notes,
    date: trade.date,
  }
}

/**
 * The old standalone build kept its journal in localStorage. This panel is the
 * only place that copy is ever touched: it reports what exists, imports only
 * after a confirmation, and deletes only on a separate, explicit request.
 */
export function LegacyImportBanner({
  repository,
  userId,
  onImported,
}: LegacyImportBannerProps) {
  const { notify } = useToast()
  const [snapshot, setSnapshot] = useState<LegacySnapshot | null>(() => readLegacySnapshot())
  const [marker, setMarker] = useState<LegacyImportMarker | null>(() => readLegacyMarker())
  const [dismissed, setDismissed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState<'import' | 'remove' | null>(null)

  if (!snapshot || dismissed) return null

  const importedHere = marker?.userId === userId
  const plural = snapshot.count === 1 ? 'trade' : 'trades'

  const runImport = async () => {
    const importMany = repository.importMany
    if (!importMany) {
      notify('This journal cannot import trades.', 'error')
      return
    }

    setConfirm(null)
    setBusy(true)
    try {
      const count = await importMany(snapshot.trades.map(toDraft))
      const next: LegacyImportMarker = {
        userId,
        count,
        importedAt: new Date().toISOString(),
      }
      writeLegacyMarker(next)
      setMarker(next)
      onImported()
      notify(
        `Imported ${count} ${count === 1 ? 'trade' : 'trades'}. The old browser copy is untouched.`,
        'success',
      )
    } catch (cause) {
      notify(
        cause instanceof Error && cause.message
          ? cause.message
          : 'The import did not complete. Nothing was changed.',
        'error',
      )
    } finally {
      setBusy(false)
    }
  }

  const runRemove = () => {
    removeLegacyTrades()
    setConfirm(null)
    setSnapshot(null)
    notify('Old browser copy removed.', 'info')
  }

  return (
    <>
      <section
        aria-label="Previous version data"
        className="mb-4 overflow-hidden rounded-xl border border-acid/20 bg-acid/[0.04]"
      >
        <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-acid/20 bg-acid/[0.08] text-acid">
              <Archive className="h-3.5 w-3.5" />
            </span>
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-acid">
                {importedHere ? 'Previous version · imported' : 'Previous version'}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-fog-300">
                {importedHere ? (
                  <>
                    <span className="font-mono text-fog-100 tnum">{snapshot.count}</span>{' '}
                    {plural} were imported into this account on{' '}
                    {formatDate(marker.importedAt)}. The old browser copy is still here and
                    has not been deleted.
                  </>
                ) : (
                  <>
                    <span className="font-mono text-fog-100 tnum">{snapshot.count}</span>{' '}
                    {plural} from the earlier version are saved in this browser, dated{' '}
                    {formatDate(snapshot.firstDate)} to {formatDate(snapshot.lastDate)}.
                    Nothing has been uploaded.
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 pl-10 sm:pl-0">
            {importedHere ? (
              <>
                <Button size="sm" variant="secondary" onClick={() => setConfirm('remove')}>
                  Remove old copy
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDismissed(true)}>
                  Keep it
                </Button>
              </>
            ) : (
              <>
                <Button
                  size="sm"
                  variant="primary"
                  loading={busy}
                  disabled={!repository.importMany}
                  onClick={() => setConfirm('import')}
                >
                  Import to my account
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDismissed(true)}>
                  Not now
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={confirm === 'import'}
        title={`Import ${snapshot.count} ${plural}?`}
        description={`They will be added to your account with their original trade dates. The browser copy stays exactly where it is, so nothing is lost if you change your mind.`}
        confirmLabel="Import trades"
        tone="default"
        onConfirm={() => void runImport()}
        onCancel={() => setConfirm(null)}
      />

      <ConfirmDialog
        open={confirm === 'remove'}
        title="Remove the old browser copy?"
        description={`The ${snapshot.count} ${plural} already in your account are not affected. This only deletes the leftover copy stored in this browser.`}
        confirmLabel="Remove old copy"
        tone="danger"
        onConfirm={runRemove}
        onCancel={() => setConfirm(null)}
      />
    </>
  )
}
