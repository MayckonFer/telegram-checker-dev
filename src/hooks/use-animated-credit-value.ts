import { useEffect, useRef, useState } from 'react'

type UseAnimatedCreditValueOptions = {
  durationMs?: number
}

type AnimatedCreditState = {
  displayValue: number
  isSpending: boolean
  delta: number
}

function easeOutCubic(progress: number) {
  return 1 - (1 - progress) ** 3
}

export function useAnimatedCreditValue(
  value: number,
  { durationMs = 1100 }: UseAnimatedCreditValueOptions = {},
): AnimatedCreditState {
  const [displayValue, setDisplayValue] = useState(value)
  const [isSpending, setIsSpending] = useState(false)
  const [delta, setDelta] = useState(0)
  const previousValueRef = useRef(value)
  const frameRef = useRef<number | null>(null)
  const spendTimeoutRef = useRef<number | null>(null)
  const isFirstRenderRef = useRef(true)

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false
      previousValueRef.current = value
      setDisplayValue(value)
      return
    }

    const from = previousValueRef.current
    const to = value
    previousValueRef.current = to

    if (!Number.isFinite(from) || !Number.isFinite(to) || from === to) {
      setDisplayValue(to)
      return
    }

    if (frameRef.current != null) {
      window.cancelAnimationFrame(frameRef.current)
    }
    if (spendTimeoutRef.current != null) {
      window.clearTimeout(spendTimeoutRef.current)
    }

    if (to >= from) {
      setIsSpending(false)
      setDelta(0)
      setDisplayValue(to)
      return
    }

    const spent = from - to
    const startedAt = performance.now()

    setIsSpending(true)
    setDelta(-spent)
    setDisplayValue(from)

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / durationMs)
      const nextValue = from - (from - to) * easeOutCubic(progress)

      setDisplayValue(progress === 1 ? to : nextValue)

      if (progress < 1) {
        frameRef.current = window.requestAnimationFrame(tick)
        return
      }

      frameRef.current = null
      spendTimeoutRef.current = window.setTimeout(() => {
        setIsSpending(false)
        setDelta(0)
        spendTimeoutRef.current = null
      }, 450)
    }

    frameRef.current = window.requestAnimationFrame(tick)

    return () => {
      if (frameRef.current != null) {
        window.cancelAnimationFrame(frameRef.current)
      }
      if (spendTimeoutRef.current != null) {
        window.clearTimeout(spendTimeoutRef.current)
      }
    }
  }, [durationMs, value])

  return {
    displayValue,
    isSpending,
    delta,
  }
}
