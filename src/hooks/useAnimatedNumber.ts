import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

interface AnimatedNumberOptions {
  /** Milliseconds for a full transition. */
  duration?: number
  /** Skip the animation entirely (e.g. when off-screen). */
  enabled?: boolean
}

/**
 * Tweens a number towards its target with rAF so headline statistics count up
 * instead of snapping. Starts from zero on mount and from the current value on
 * every later change, so updates never jump backwards.
 */
export function useAnimatedNumber(
  target: number,
  { duration = 900, enabled = true }: AnimatedNumberOptions = {},
) {
  const reducedMotion = usePrefersReducedMotion()
  const shouldAnimate = enabled && !reducedMotion && Number.isFinite(target)
  const [display, setDisplay] = useState(shouldAnimate ? 0 : target)
  const currentRef = useRef(shouldAnimate ? 0 : target)

  useEffect(() => {
    if (!shouldAnimate) {
      currentRef.current = target
      setDisplay(target)
      return
    }

    const from = currentRef.current
    const delta = target - from
    if (Math.abs(delta) < 0.0001) {
      currentRef.current = target
      setDisplay(target)
      return
    }

    let frame = 0
    const started = performance.now()

    const step = (now: number) => {
      const progress = Math.min(1, (now - started) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      const value = from + delta * eased
      currentRef.current = value
      setDisplay(value)

      if (progress < 1) {
        frame = requestAnimationFrame(step)
      } else {
        currentRef.current = target
        setDisplay(target)
      }
    }

    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, duration, shouldAnimate])

  return display
}
