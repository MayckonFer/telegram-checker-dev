import { MOCK_CHECKER_PHONE_RESULTS } from "@/mocks/checker"
import type {
  ContatosListResponse,
  ListContatosParams,
} from "@/types/numbercheck-api"

export async function listContatos(
  params: ListContatosParams = {}
): Promise<ContatosListResponse> {
  await new Promise((resolve) => setTimeout(resolve, 120))

  const page = params.page ?? 1
  const limit = params.limit ?? 50
  const q = (params.q ?? "").trim().toLowerCase()

  const filtered = MOCK_CHECKER_PHONE_RESULTS.filter((item) => {
    if (!q) return true
    return item.valor.includes(q) || item.numero.includes(q)
  })

  const start = (page - 1) * limit
  const slice = filtered.slice(start, start + limit)

  return {
    total: filtered.length,
    page,
    limit,
    data: slice.map((item, index) => ({
      id: index + 1 + start,
      canal: params.canal ?? "Telegram",
      valor: item.valor,
      verificacao: {
        encontrado: item.whatsapp === "sim" ? "sim" : "nao",
        verificado_em: item.verificadoEm?.toISOString() ?? null,
      },
      created_at: item.verificadoEm?.toISOString() ?? new Date().toISOString(),
    })),
  }
}
