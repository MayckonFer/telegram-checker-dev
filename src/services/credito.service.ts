import type {
  CreditoHistoricoItem,
  ListCreditoHistoricoParams,
} from "@/types/numbercheck-api"

export type { CreditoHistoricoItem, ListCreditoHistoricoParams }

const MOCK_HISTORICO: CreditoHistoricoItem[] = [
  {
    id: 1,
    user_id: 1,
    pedido_id: 1,
    tipo: "debito_pedido",
    valor: -12.5,
    saldo_depois: 987.5,
    observacao: "Pedido #1 (mock)",
    admin_id: null,
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    user_id: 1,
    pedido_id: null,
    tipo: "ajuste_admin",
    valor: 1000,
    saldo_depois: 1000,
    observacao: "Crédito inicial (mock)",
    admin_id: 1,
    created_at: new Date(Date.now() - 86_400_000).toISOString(),
  },
]

export async function listCreditoHistorico(
  params: ListCreditoHistoricoParams = {}
) {
  await new Promise((resolve) => setTimeout(resolve, 120))
  const limit = params.limit ?? 50
  return structuredClone(MOCK_HISTORICO.slice(0, limit))
}
