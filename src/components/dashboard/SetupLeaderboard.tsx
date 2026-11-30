import { ArrowUpRight } from 'lucide-react'
import type { SetupStats } from '../../types'
import { Card } from '../ui/Card'
import { formatPercent, formatR } from '../../lib/format'

interface SetupLeaderboardProps {
  setups: SetupStats[]
  limit?: number
  onViewAll?: () => void
}

export function SetupLeaderboard({ setups, limit = 4, onViewAll }: SetupLeaderboardProps) {
  const visible = setups.slice(0, limit)

  return (
    <Card className="flex flex-col">
      <div className="flex items-start justify-between gap-3 px-5 pt-[18px]">
        <div>
          <h2 className="text-[13.5px] font-medium tracking-[-0.01em] text-fog-100">
            Playbook edge
          </h2>
          <p className="mt-0.5 text-[11px] text-fog-500">Net R by setup</p>
        </div>
        {onViewAll ? (
          <button
            type="button"
            onClick={onViewAll}
            className="group inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-[10.5px] font-medium text-fog-400 transition-colors hover:text-acid"
          >
            Analytics
            <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-5 pb-4 pt-2">
        {visible.length === 0 ? (
          <p className="py-10 text-center text-[11.5px] text-fog-500">
            No setups recorded in this period.
          </p>
        ) : (
          <div className="flex flex-1 flex-col">
            {visible.map((setup, index) => (
              <div
                key={setup.setup}
                className="group flex items-center justify-between gap-3 border-b border-white/[0.045] py-2.5 last:border-0"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="w-4 shrink-0 font-mono text-[9px] text-fog-600 tnum">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-medium text-fog-200">
                      {setup.setup}
                    </p>
                    <p className="mt-0.5 font-mono text-[9px] text-fog-500">
                      {setup.trades} trades · {formatPercent(setup.winRate, 0)} win
                    </p>
                  </div>
                </div>
                <span
                  className={
                    setup.netR >= 0
                      ? 'shrink-0 font-mono text-[11.5px] text-mint tnum'
                      : 'shrink-0 font-mono text-[11.5px] text-coral tnum'
                  }
                >
                  {formatR(setup.netR)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  )
}
