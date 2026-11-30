import { Search, X } from 'lucide-react'
import type { TradeFilters } from '../types'
import { PERIOD_OPTIONS, countActiveFilters, filtersAreActive } from '../lib/filters'
import { Button } from './ui/Button'
import { Card } from './ui/Card'
import { Select } from './ui/Select'
import { Segmented } from './ui/Segmented'
import { Badge } from './ui/Badge'

interface FilterBarProps {
  filters: TradeFilters
  setups: string[]
  resultCount: number
  totalCount: number
  onChange: (patch: Partial<TradeFilters>) => void
  onClear: () => void
}

export function FilterBar({
  filters,
  setups,
  resultCount,
  totalCount,
  onChange,
  onClear,
}: FilterBarProps) {
  const active = filtersAreActive(filters)
  const activeCount = countActiveFilters(filters)

  return (
    <Card className="p-3 sm:p-3.5">
      <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-fog-500" />
          <input
            type="search"
            value={filters.search}
            onChange={(event) => onChange({ search: event.target.value })}
            placeholder="Search pair, setup, notes…"
            aria-label="Search trades"
            className="h-10 w-full rounded-xl border border-white/[0.08] bg-ink-950/60 pl-9 pr-9 text-[13px] text-fog-100 outline-none transition-colors placeholder:text-fog-500 hover:border-white/[0.14] focus:border-acid/45 focus:bg-ink-950/80 focus:ring-2 focus:ring-acid/10"
          />
          {filters.search ? (
            <button
              type="button"
              onClick={() => onChange({ search: '' })}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-fog-500 transition-colors hover:bg-white/[0.06] hover:text-fog-200"
            >
              <X className="h-3 w-3" />
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:flex xl:items-center">
          <Select
            aria-label="Filter by direction"
            value={filters.direction}
            onChange={(event) =>
              onChange({ direction: event.target.value as TradeFilters['direction'] })
            }
            className="xl:w-[128px]"
          >
            <option value="all">All directions</option>
            <option value="long">Long</option>
            <option value="short">Short</option>
          </Select>

          <Select
            aria-label="Filter by session"
            value={filters.session}
            onChange={(event) =>
              onChange({ session: event.target.value as TradeFilters['session'] })
            }
            className="xl:w-[124px]"
          >
            <option value="all">All sessions</option>
            <option value="Asia">Asia</option>
            <option value="London">London</option>
            <option value="New York">New York</option>
          </Select>

          <Select
            aria-label="Filter by setup"
            value={filters.setup}
            onChange={(event) => onChange({ setup: event.target.value })}
            className="xl:w-[152px]"
          >
            <option value="all">All setups</option>
            {setups.map((setup) => (
              <option key={setup} value={setup}>
                {setup}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter by result"
            value={filters.result}
            onChange={(event) =>
              onChange({ result: event.target.value as TradeFilters['result'] })
            }
            className="xl:w-[128px]"
          >
            <option value="all">All results</option>
            <option value="win">Wins</option>
            <option value="loss">Losses</option>
            <option value="breakeven">Breakeven</option>
          </Select>
        </div>

        {active ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="self-start text-fog-400 xl:self-auto"
          >
            <X className="h-3 w-3" />
            Clear
          </Button>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/[0.05] pt-2.5">
        <div className="flex items-center gap-2.5">
          <span className="eyebrow hidden sm:inline">Period</span>
          <Segmented
            ariaLabel="Filter by period"
            options={PERIOD_OPTIONS}
            value={filters.period}
            onChange={(period) => onChange({ period })}
          />
        </div>
        <div className="flex items-center gap-2">
          {activeCount > 0 ? (
            <Badge tone="accent">
              {activeCount} active
            </Badge>
          ) : null}
          <span className="font-mono text-[10px] text-fog-500 tnum">
            {resultCount} / {totalCount} trades
          </span>
        </div>
      </div>
    </Card>
  )
}
