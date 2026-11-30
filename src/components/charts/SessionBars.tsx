import type { SessionStats } from '../../types'
import { formatR } from '../../lib/format'

export function SessionBars({ stats }: { stats: SessionStats[] }) {
  if (stats.length === 0) {
    return (
      <p className="px-3 py-10 text-center text-[11.5px] text-fog-500">
        No session data for this period.
      </p>
    )
  }

  return (
    <div className="space-y-4 px-3 pb-2 pt-1">
      {stats.map((session) => (
        <div key={session.session} className="group">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className={
                  session.netR >= 0
                    ? 'h-1.5 w-1.5 rounded-full bg-mint/80'
                    : 'h-1.5 w-1.5 rounded-full bg-coral/80'
                }
              />
              <span className="text-[12px] font-medium text-fog-200">{session.session}</span>
              <span className="font-mono text-[9px] text-fog-500">
                {session.trades} {session.trades === 1 ? 'trade' : 'trades'}
              </span>
            </div>
            <span
              className={
                session.netR >= 0
                  ? 'font-mono text-[11.5px] text-mint tnum'
                  : 'font-mono text-[11.5px] text-coral tnum'
              }
            >
              {formatR(session.netR)}
            </span>
          </div>
          <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-white/[0.05]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-acid/35 to-acid/90 transition-[width] duration-700 ease-out"
              style={{ width: `${Math.max(2, session.winRate)}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between font-mono text-[9px] text-fog-500">
            <span>{session.winRate.toFixed(0)}% win rate</span>
            <span>{formatR(session.avgR)} avg</span>
          </div>
        </div>
      ))}
    </div>
  )
}
