/**
 * Small helpers for pleasant, readable chart axes.
 *
 * Charts should label values a human would choose — 0R, 5R, 10R — rather than
 * whatever falls out of dividing an arbitrary padded range into four slices.
 */

function niceStep(rough: number): number {
  if (!Number.isFinite(rough) || rough <= 0) return 1
  const magnitude = Math.pow(10, Math.floor(Math.log10(rough)))
  const residual = rough / magnitude

  let factor: number
  if (residual <= 1) factor = 1
  else if (residual <= 2) factor = 2
  else if (residual <= 2.5) factor = 2.5
  else if (residual <= 5) factor = 5
  else factor = 10

  return factor * magnitude
}

/**
 * Returns "nice" tick values inside [min, max]. The domain itself is left
 * untouched so the plotted area keeps its proportions; only the labels are
 * rounded to multiples of a clean step.
 */
export function niceTicks(min: number, max: number, targetCount = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) {
    return [min]
  }

  const step = niceStep((max - min) / Math.max(1, targetCount))
  const start = Math.ceil(min / step - 1e-9) * step
  const ticks: number[] = []

  for (let value = start; value <= max + step * 1e-9; value += step) {
    ticks.push(Math.abs(value) < step * 1e-9 ? 0 : Number(value.toFixed(10)))
  }

  if (min <= 0 && max >= 0 && !ticks.some((tick) => Math.abs(tick) < 1e-9)) {
    ticks.push(0)
    ticks.sort((a, b) => a - b)
  }

  return ticks
}

/** Number of decimal places needed to render a tick step without rounding. */
export function decimalsForStep(step: number): number {
  if (!Number.isFinite(step) || step <= 0) return 1
  const exponent = Math.floor(Math.log10(step))
  const scaled = step / Math.pow(10, exponent)
  const base = Math.max(0, -exponent)
  return Math.abs(scaled - Math.round(scaled)) > 1e-9 ? base + 1 : base
}
