import type {
  ConfigResponse,
  CustoEstimado,
  EstimarCustoRequest,
} from "@/types/numbercheck-api"

const MOCK_CONFIG: ConfigResponse = {
  min_numeros: 1,
  max_numeros: 100_000,
  cache_dias: 7,
  export_dias_limite: 7,
  variantes: [
    {
      nome: "whatsapp_simples",
      task_type: "lookup_simple",
      preco_por_10k_usd: 12,
    },
    {
      nome: "whatsapp_avancado",
      task_type: "lookup_advanced",
      preco_por_10k_usd: 28,
    },
  ],
  ufs_ddds_brasil: null,
}

function buildCusto(
  variante: string,
  quantidade: number
): CustoEstimado {
  const preco =
    MOCK_CONFIG.variantes.find((item) => item.nome === variante)
      ?.preco_por_10k_usd ?? 12
  const minimo = 100
  const quantidadeCobravel = Math.max(quantidade, minimo)
  const custo = (quantidadeCobravel / 10_000) * preco

  return {
    variante,
    quantidade_enviar: quantidade,
    minimo_cobranca: minimo,
    quantidade_cobravel: quantidadeCobravel,
    preco_por_10k_usd: preco,
    custo_estimado_usd: custo,
    aviso_minimo:
      quantidade < minimo
        ? `Cobrança mínima de ${minimo} perfis.`
        : null,
    unitario_efetivo_usd: custo / Math.max(quantidadeCobravel, 1),
  }
}

export async function getConfig() {
  await delay()
  return structuredClone(MOCK_CONFIG)
}

export async function estimarCusto(payload: EstimarCustoRequest = {}) {
  await delay()
  return buildCusto(
    payload.variante ?? "whatsapp_simples",
    payload.quantidade ?? 0
  )
}

function delay(ms = 120) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
