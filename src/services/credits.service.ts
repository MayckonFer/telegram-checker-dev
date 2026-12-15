import { getMe } from "@/services/auth/get-me.service"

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

/** Saldo vem de GET /auth/me (NumberCheck). Bônus ainda não existem nesta API. */
export async function getMeCredits(): Promise<MeCreditsApi> {
  const user = await getMe()

  return {
    credits: String(user.credito),
    active_bonuses: [],
  }
}
