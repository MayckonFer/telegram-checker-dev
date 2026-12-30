import { authApi } from '@/lib/axios'
import type {
  CheckerVariante,
  ConfigResponse,
  ConfigVariante,
  CustoEstimado,
  EstimarCustoRequest,
} from '@/types/numbercheck-api'

const DEFAULT_VARIANTE: CheckerVariante = 'telegram_telefone'

type EstimarCustoApiResponse = Partial<CustoEstimado> & {
  variante?: string
  minimo_linhas?: number
  custo_estimado?: number
  quantidade_consultas?: number
  tamanho_bloco?: number
  preco_por_bloco?: number
  blocos_cobrados?: number
  cotacao_usd_brl?: number
}

type ConfigVarianteApi = Partial<ConfigVariante> & {
  nome?: string
  task_type?: string
}

function toBrl(usd: number | undefined, cotacao: number | undefined) {
  const rate = Number(cotacao) || 1
  return (Number(usd) || 0) * rate
}

function optionalNumber(value: number | undefined) {
  return value === undefined ? undefined : Number(value)
}

export function normalizeCusto(
  data: EstimarCustoApiResponse = {},
): CustoEstimado {
  const tamanhoBloco = Number(data.tamanho_bloco ?? 0) || undefined
  const minimo =
    Number(data.minimo_cobranca ?? data.minimo_linhas ?? tamanhoBloco ?? 0) || 0
  const cotacao = data.cotacao_usd_brl

  return {
    variante: data.variante ?? DEFAULT_VARIANTE,
    quantidade_enviar: Number(
      data.quantidade_enviar ?? data.quantidade_consultas ?? 0,
    ),
    minimo_cobranca: minimo,
    quantidade_cobravel: Number(data.quantidade_cobravel ?? 0),
    preco_por_10k_usd: Number(data.preco_por_10k_usd ?? 0),
    custo_estimado_usd: Number(data.custo_estimado_usd ?? 0),
    custo_estimado_brl: Number(
      data.custo_estimado_brl ??
        data.custo_estimado ??
        toBrl(data.custo_estimado_usd, cotacao),
    ),
    preco_por_10k_brl: Number(
      data.preco_por_10k_brl ?? toBrl(data.preco_por_10k_usd, cotacao),
    ),
    aviso_minimo: data.aviso_minimo ?? null,
    unitario_efetivo_usd: Number(data.unitario_efetivo_usd ?? 0),
    tamanho_bloco: tamanhoBloco,
    // preco_por_bloco chega em USD; a UI exibe em BRL.
    preco_por_bloco:
      data.preco_por_bloco === undefined
        ? undefined
        : toBrl(data.preco_por_bloco, cotacao),
    blocos_cobrados: optionalNumber(data.blocos_cobrados),
  }
}

function normalizeVariante(
  data: ConfigVarianteApi,
  cotacao: number | undefined,
): ConfigVariante {
  const exemplo =
    data.exemplo_custo_1000 && typeof data.exemplo_custo_1000 === 'object'
      ? normalizeCusto({
          cotacao_usd_brl: cotacao,
          ...(data.exemplo_custo_1000 as EstimarCustoApiResponse),
        })
      : data.exemplo_custo_500 && typeof data.exemplo_custo_500 === 'object'
        ? normalizeCusto({
            cotacao_usd_brl: cotacao,
            ...(data.exemplo_custo_500 as EstimarCustoApiResponse),
          })
        : undefined

  const precoPor10kUsd = Number(
    data.preco_por_10k_usd ?? exemplo?.preco_por_10k_usd ?? 0,
  )

  return {
    nome: data.nome ?? DEFAULT_VARIANTE,
    task_type: data.task_type ?? '',
    entrada: data.entrada,
    tamanho_bloco: optionalNumber(data.tamanho_bloco) ?? exemplo?.tamanho_bloco,
    preco_por_bloco:
      data.preco_por_bloco === undefined
        ? exemplo?.preco_por_bloco
        : toBrl(data.preco_por_bloco, cotacao),
    preco_por_10k_usd: precoPor10kUsd,
    preco_por_10k_brl: Number(
      data.preco_por_10k_brl ?? toBrl(precoPor10kUsd, cotacao),
    ),
    exemplo_custo_500: data.exemplo_custo_500,
    exemplo_custo_1000: data.exemplo_custo_1000,
  }
}

export async function getConfig(): Promise<ConfigResponse> {
  const { data } = await authApi.get<ConfigResponse>('/config')

  return {
    ...data,
    min_numeros: data.min_numeros ?? data.min_linhas ?? 500,
    variantes: Array.isArray(data.variantes)
      ? data.variantes.map((variante) =>
          normalizeVariante(variante, data.cotacao_usd_brl),
        )
      : [],
  }
}

export async function estimarCusto(
  payload: EstimarCustoRequest = {},
): Promise<CustoEstimado> {
  const { data } = await authApi.post<EstimarCustoApiResponse>(
    '/config/estimar-custo',
    {
      variante: payload.variante ?? DEFAULT_VARIANTE,
      quantidade: payload.quantidade ?? 0,
    },
  )

  return normalizeCusto(data)
}
