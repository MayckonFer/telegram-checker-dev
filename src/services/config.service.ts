import { authApi } from "@/lib/axios"
import type {
  CheckerVariante,
  ConfigResponse,
  CustoEstimado,
  EstimarCustoRequest,
} from "@/types/numbercheck-api"

const DEFAULT_VARIANTE: CheckerVariante = "telegram_telefone"

type EstimarCustoApiResponse = Partial<CustoEstimado> & {
  variante?: string
  minimo_linhas?: number
  custo_estimado?: number
  quantidade_consultas?: number
}

export function normalizeCusto(
  data: EstimarCustoApiResponse = {},
): CustoEstimado {
  return {
    variante: data.variante ?? DEFAULT_VARIANTE,
    quantidade_enviar: Number(data.quantidade_enviar ?? data.quantidade_consultas ?? 0),
    minimo_cobranca: Number(data.minimo_cobranca ?? data.minimo_linhas ?? 0),
    quantidade_cobravel: Number(data.quantidade_cobravel ?? 0),
    preco_por_10k_usd: Number(data.preco_por_10k_usd ?? 0),
    custo_estimado_usd: Number(
      data.custo_estimado_usd ?? data.custo_estimado ?? 0,
    ),
    aviso_minimo: data.aviso_minimo ?? null,
    unitario_efetivo_usd: Number(data.unitario_efetivo_usd ?? 0),
  }
}

export async function getConfig(): Promise<ConfigResponse> {
  const { data } = await authApi.get<ConfigResponse>("/config")
  return data
}

export async function estimarCusto(
  payload: EstimarCustoRequest = {},
): Promise<CustoEstimado> {
  const { data } = await authApi.post<EstimarCustoApiResponse>(
    "/config/estimar-custo",
    {
      variante: payload.variante ?? DEFAULT_VARIANTE,
      quantidade: payload.quantidade ?? 0,
    },
  )

  return normalizeCusto(data)
}
