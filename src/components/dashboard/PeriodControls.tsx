import { SlidersHorizontal, X } from 'lucide-react'
import type { Period, TradeFilters } from '../../types'
import { PERIOD_OPTIONS } from '../../lib/filters'
import { Segmented } from '../ui/Segmented'

interface PeriodControlsProps {
  filters: TradeFilters
  onPeriodChange: (period: Period) => void
  onClearFilters: () => void
}

export function PeriodControls({
  filters,
  onPeriodChange,
  onClearFilters,
}: PeriodControlsProps) {
  const extraFilters = [
    filters.search.trim() !== '',
    filters.direction !== 'all',
    filters.session !== 'all',
    filters.setup !== 'all',
    filters.result !== 'all',
  ].filter(Boolean).length

  return (
    <>
      {extraFilters > 0 ? (
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-acid/20 bg-acid/[0.06] px-2.5 font-mono text-[9px] uppercase tracking-[0.08em] text-acid transition-colors hover:bg-acid/[0.11]"
          title="Clear all filters"
        >
          <SlidersHorizontal className="h-3 w-3" />
          {extraFilters} filter{extraFilters > 1 ? 's' : ''}
          <X className="h-3 w-3" />
        </button>
      ) : null}
      <Segmented
        ariaLabel="Select performance period"
        options={PERIOD_OPTIONS}
        value={filters.period}
        onChange={onPeriodChange}
      />
    </>
  )
}
