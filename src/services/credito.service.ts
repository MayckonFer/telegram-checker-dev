import { authApi } from "@/lib/axios"
import type {
  CreditoHistoricoItem,
  ListCreditoHistoricoParams,
} from "@/types/numbercheck-api"

export type { CreditoHistoricoItem, ListCreditoHistoricoParams }

export async function listCreditoHistorico(
  params: ListCreditoHistoricoParams = {}
): Promise<CreditoHistoricoItem[]> {
  const { data } = await authApi.get<CreditoHistoricoItem[] | { data?: CreditoHistoricoItem[] }>(
    "/credito/historico",
    {
      params: {
        limit: params.limit ?? 50,
        ...(params.user_id != null ? { user_id: params.user_id } : {}),
      },
    }
  )

  if (Array.isArray(data)) {
    return data
  }

  return Array.isArray(data?.data) ? data.data : []
}
