import { MOCK_CHECKER_FILES } from "@/mocks/checker"
import type {
  CreatePedidoRequest,
  CreatePedidoResponse,
  ExportFormato,
  ListPedidosParams,
  Pedido,
  PedidosListResponse,
} from "@/types/numbercheck-api"

function delay(ms = 150) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function fileToPedido(file: (typeof MOCK_CHECKER_FILES)[number]): Pedido {
  const id = Number(String(file.id).replace(/\D/g, "")) || Date.now()
  const status =
    file.status === "concluido"
      ? "finalizado"
      : file.status === "erro"
        ? "erro"
        : file.status === "processando"
          ? "processando"
          : "pendente"

  return {
    id,
    user_id: 1,
    canal: "whatsapp",
    variante: file.variante || "whatsapp_simples",
    status,
    progresso_pct: file.progress ?? (status === "finalizado" ? 100 : 0),
    processados: file.processados ?? 0,
    total_processar: file.total ?? 0,
    tempo_decorrido: null,
    task_id: null,
    task_status: null,
    task_total: null,
    task_success: null,
    task_failure: null,
    total_itens: file.total ?? 0,
    extraidos: file.total ?? 0,
    sucessos: file.whatsapp ?? 0,
    falhas: 0,
    processando: status === "processando" ? 1 : 0,
    nao_encontrados: 0,
    wpp: file.whatsapp ?? 0,
    gasto: file.gasto ?? 0,
    meta: {
      fixos: file.fixos,
      moveis: file.moveis,
      contato_valido: file.anatel,
      total_linhas: file.total,
      ufs: file.stats?.uf,
      ddds: file.stats?.ddd,
      fileName: file.fileName,
      inputType: file.inputType,
    },
    created_at: file.createdAt.toISOString(),
    updated_at: file.createdAt.toISOString(),
    contatos: [],
  }
}

const pedidosStore: Pedido[] = MOCK_CHECKER_FILES.map(fileToPedido)

export async function listPedidos(
  params: ListPedidosParams = {}
): Promise<PedidosListResponse> {
  await delay()
  const page = params.page ?? 1
  const limit = params.limit ?? 20
  const start = (page - 1) * limit
  const data = pedidosStore.slice(start, start + limit)

  return {
    total: pedidosStore.length,
    page,
    limit,
    data: structuredClone(data),
  }
}

export async function getPedido(id: number | string): Promise<Pedido> {
  await delay()
  const numericId = Number(id)
  const pedido = pedidosStore.find((item) => item.id === numericId)

  if (!pedido) {
    throw new Error("Pedido não encontrado (mock).")
  }

  return structuredClone(pedido)
}

export async function createPedido(
  payload: CreatePedidoRequest
): Promise<CreatePedidoResponse> {
  await delay(300)

  const id = Math.max(0, ...pedidosStore.map((p) => p.id)) + 1
  const total =
    (Array.isArray(payload.novos) ? payload.novos.length : 0) ||
    (Array.isArray(payload.reprocessar) ? payload.reprocessar.length : 0) ||
    100

  const pedido: Pedido = {
    id,
    user_id: 1,
    canal: "whatsapp",
    variante: payload.variante ?? "whatsapp_simples",
    status: "processando",
    progresso_pct: 5,
    processados: 0,
    total_processar: total,
    tempo_decorrido: null,
    task_id: `mock-${id}`,
    task_status: "running",
    task_total: total,
    task_success: 0,
    task_failure: 0,
    total_itens: total,
    extraidos: 0,
    sucessos: 0,
    falhas: 0,
    processando: total,
    nao_encontrados: 0,
    wpp: 0,
    gasto: 0,
    meta: payload.meta ?? { fileName: payload.file?.name },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    contatos: [],
  }

  pedidosStore.unshift(pedido)

  return {
    pedido: structuredClone(pedido),
    credito: 9_500,
  }
}

export async function exportPedido(
  id: number | string,
  formato: ExportFormato = "csv"
) {
  await delay()
  const content = "valor,whatsapp\n5511999998888,sim\n"
  const blob = new Blob([content], {
    type:
      formato === "xlsx"
        ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        : "text/csv;charset=utf-8;",
  })

  return {
    blob,
    fileName: `pedido-${id}.${formato === "xlsx" ? "xlsx" : "csv"}`,
  }
}

export async function downloadPedidoExport(
  id: number | string,
  formato: ExportFormato = "csv"
) {
  const { blob, fileName } = await exportPedido(id, formato)
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")

  link.href = url
  link.download = fileName
  link.rel = "noopener"
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
