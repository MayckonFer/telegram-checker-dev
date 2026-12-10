import { useEffect, useRef } from 'react'

import { consumePendingCreditReason } from './credit-change-reason'
import { useCreditsController } from './controller'
import { showCreditMovementToast } from './show-credit-movement-toast'

export function CreditsChangeToaster() {
  const { credits, isCreditsReady } = useCreditsController()
  const previousBalanceRef = useRef<number | null>(null)

  useEffect(() => {
    if (!isCreditsReady) return

    const balance = Number(credits.credits)

    if (!Number.isFinite(balance)) return

    if (previousBalanceRef.current == null) {
      previousBalanceRef.current = balance
      return
    }

    const previous = previousBalanceRef.current

    if (previous === balance) return

    previousBalanceRef.current = balance

    const delta = balance - previous
    const reason =
      consumePendingCreditReason() ??
      (delta < 0 ? 'Uso de créditos na plataforma' : 'Entrada de créditos na plataforma')

    showCreditMovementToast({
      direction: delta < 0 ? 'out' : 'in',
      amount: Math.abs(delta),
      reason,
      balanceAfter: balance,
    })
  }, [credits.credits, isCreditsReady])

  return null
}
