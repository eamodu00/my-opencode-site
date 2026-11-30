import type { SetupStats } from '../../types'
import { formatPercent, formatR } from '../../lib/format'

export function SetupTable({ setups }: { setups: SetupStats[] }) {
  if (setups.length === 0) {
    return (
      <p className="px-5 py-12 text-center text-[11.5px] text-fog-500">
        No setup data for this period.
      </p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left">
        <thead>
          <tr className="border-b border-white/[0.06]">
            <th className="px-5 py-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-fog-500">
              Setup
            </th>
            <th className="px-3 py-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-fog-500">
              Trades
            </th>
            <th className="px-3 py-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-fog-500">
              Win rate
            </th>
            <th className="px-3 py-2.5 text-right font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-fog-500">
              Avg R
            </th>
            <th className="px-5 py-2.5 text-right font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-fog-500">
              Net R
            </th>
          </tr>
        </thead>
        <tbody>
          {setups.map((setup) => (
            <tr
              key={setup.setup}
              className="border-b border-white/[0.04] transition-colors last:border-0 hover:bg-white/[0.022]"
            >
              <td className="px-5 py-3">
                <span className="text-[12px] font-medium text-fog-200">{setup.setup}</span>
              </td>
              <td className="px-3 py-3">
                <span className="font-mono text-[10.5px] text-fog-400 tnum">{setup.trades}</span>
              </td>
              <td className="px-3 py-3">
                <div className="flex items-center gap-2">
                  <div className="h-[3px] w-16 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-acid/35 to-acid/80"
                      style={{ width: `${Math.max(2, setup.winRate)}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-fog-300 tnum">
                    {formatPercent(setup.winRate, 0)}
                  </span>
                </div>
              </td>
              <td className="px-3 py-3 text-right">
                <span
                  className={
                    setup.avgR >= 0
                      ? 'font-mono text-[10.5px] text-fog-300 tnum'
                      : 'font-mono text-[10.5px] text-coral tnum'
                  }
                >
                  {formatR(setup.avgR)}
                </span>
              </td>
              <td className="px-5 py-3 text-right">
                <span
                  className={
                    setup.netR >= 0
                      ? 'font-mono text-[11px] font-medium text-mint tnum'
                      : 'font-mono text-[11px] font-medium text-coral tnum'
                  }
                >
                  {formatR(setup.netR)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
