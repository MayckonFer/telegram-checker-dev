import { useEffect } from 'react'

import { moneyFormat } from '@/utils/money.util'
import { cn } from '@/lib/utils'
import { useAnimatedCreditValue } from '@/hooks/use-animated-credit-value'

type AnimatedCreditValueProps = {
  value: number
  className?: string
  hideAcronym?: boolean
  showDelta?: boolean
  durationMs?: number
  onSpendingChange?: (isSpending: boolean) => void
}

export function AnimatedCreditValue({
  value,
  className,
  hideAcronym,
  showDelta = true,
  durationMs,
  onSpendingChange,
}: AnimatedCreditValueProps) {
  const { displayValue, isSpending, delta } = useAnimatedCreditValue(value, {
    durationMs,
  })

  useEffect(() => {
    onSpendingChange?.(isSpending)
  }, [isSpending, onSpendingChange])

  return (
    <span
      className={cn(
        'relative inline-flex items-baseline gap-1 tabular-nums transition-colors duration-300',
        isSpending && 'animate-credit-spend text-red-600 dark:text-red-400',
        className,
      )}
      aria-live="polite"
    >
      <span>{moneyFormat(displayValue, hideAcronym)}</span>
      {showDelta && isSpending && delta < 0 ? (
        <span className="animate-credit-spend-delta text-[0.7em] font-medium leading-none text-red-600 dark:text-red-400">
          {moneyFormat(delta, hideAcronym)}
        </span>
      ) : null}
    </span>
  )
}
