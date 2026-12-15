import { useQueryClient } from '@tanstack/react-query'

import { statementQueryKeys } from '@/page/app/statement/query-keys'

import { setPendingCreditReason } from './credit-change-reason'
import { creditsQueryKeys } from './query-keys'

type InvalidateCreditsOptions = {
  reason?: string
  /** Tempo para manter a origem até o saldo mudar (ex.: processamento assíncrono). */
  ttlMs?: number
}

export function useInvalidateCredits() {
  const queryClient = useQueryClient()

  return async (options?: InvalidateCreditsOptions) => {
    if (options?.reason) {
      setPendingCreditReason(options.reason, options.ttlMs)
    }

    await Promise.all([
      queryClient.invalidateQueries({ queryKey: creditsQueryKeys.me() }),
      queryClient.invalidateQueries({ queryKey: statementQueryKeys.all }),
    ])
  }
}
