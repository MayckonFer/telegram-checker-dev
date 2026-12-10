import { getAuthUser } from "@/lib/auth-token"

export type ActiveBonusApi = {
  expires_at: string
  id: string
  is_available: boolean
  original_amount: string
  reason: string
  remaining_amount: string
}

export type MeCreditsApi = {
  credits: string
  active_bonuses: ActiveBonusApi[]
}

/** UI clone: saldo local do usuário mockado. */
export async function getMeCredits(): Promise<MeCreditsApi> {
  await new Promise((resolve) => setTimeout(resolve, 80))
  const user = getAuthUser()

  return {
    credits: String(user?.credito ?? 1000),
    active_bonuses: [],
  }
}
