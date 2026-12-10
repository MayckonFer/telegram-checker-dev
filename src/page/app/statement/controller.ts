import { useQuery } from '@tanstack/react-query'

import { useAuth } from '@/context/auth-provider'
import { listCreditoHistorico } from '@/services/credito.service'

import { mapMeCreditsHistory } from './mappers/map-me-credits-history'
import { statementQueryKeys } from './query-keys'
import type { StatementRecord } from './types'

export function useStatementController() {
  const { isAuthenticated } = useAuth()

  const statementQuery = useQuery({
    queryKey: statementQueryKeys.list(),
    queryFn: async () => mapMeCreditsHistory(await listCreditoHistorico({ limit: 200 })),
    enabled: isAuthenticated,
  })

  return {
    records: statementQuery.data ?? ([] as StatementRecord[]),
    isLoading: statementQuery.isLoading,
    isError: statementQuery.isError,
  }
}
