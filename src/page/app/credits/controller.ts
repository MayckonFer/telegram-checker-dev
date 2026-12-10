import { useQuery } from '@tanstack/react-query'

import { useAuth } from '@/context/auth-provider'
import { getMeCredits, type MeCreditsApi } from '@/services/credits.service'

import { creditsQueryKeys } from './query-keys'

export function useCreditsController() {
  const { isAuthenticated, user } = useAuth()
  const fallbackCredits: MeCreditsApi = {
    credits: String(user?.credito ?? 0),
    active_bonuses: [],
  }

  const creditsQuery = useQuery({
    queryKey: creditsQueryKeys.me(),
    queryFn: getMeCredits,
    enabled: isAuthenticated,
    initialData: isAuthenticated ? fallbackCredits : undefined,
    initialDataUpdatedAt: 0,
  })

  return {
    credits: creditsQuery.data ?? fallbackCredits,
    isLoadingCredits: creditsQuery.isLoading && !creditsQuery.data,
    isErrorCredits: creditsQuery.isError,
    isCreditsReady: creditsQuery.isSuccess || Boolean(user),
  }
}
