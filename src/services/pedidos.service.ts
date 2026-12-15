import { authApi } from "@/lib/axios"
import type {
  CreatePedidoRequest,
  CreatePedidoResponse,
  ExportFormato,
  ListPedidoItensParams,
  ListPedidosParams,
  Pedido,
  PedidoItem,
  PedidoItensListResponse,
  PedidosListResponse,
} from "@/types/numbercheck-api"

const PEDIDO_ITENS_PAGE_LIMIT = 200

export async function listPedidos(
  params: ListPedidosParams = {}
): Promise<PedidosListResponse> {
  const page = params.page ?? 1
  const limit = params.limit ?? 20

  const { data } = await authApi.get<PedidosListResponse>("/pedidos", {
    params: { page, limit },
  })

  return {
    total: Number(data.total) || 0,
    page: Number(data.page) || page,
    limit: Number(data.limit) || limit,
    pages: data.pages === undefined ? undefined : Number(data.pages),
    data: Array.isArray(data.data) ? data.data : [],
  }
}

export async function getPedido(id: number | string): Promise<Pedido> {
  const { data } = await authApi.get<Pedido>(`/pedidos/${id}`)
  return data
}

export async function listPedidoItens(
  id: number | string,
  params: ListPedidoItensParams = {}
): Promise<PedidoItensListResponse> {
  const page = params.page ?? 1
  const limit = params.limit ?? PEDIDO_ITENS_PAGE_LIMIT

  const { data } = await authApi.get<PedidoItensListResponse>(
    `/pedidos/${id}/itens`,
    { params: { page, limit } }
  )

  return {
    pedido_id: data.pedido_id === undefined ? undefined : Number(data.pedido_id),
    total: Number(data.total) || 0,
    page: Number(data.page) || page,
    limit: Number(data.limit) || limit,
    pages: data.pages === undefined ? undefined : Number(data.pages),
    data: Array.isArray(data.data) ? data.data : [],
  }
}

/** Agrega todas as páginas de itens (API limita `limit` em 200). */
export async function listAllPedidoItens(
  id: number | string
): Promise<PedidoItem[]> {
  const first = await listPedidoItens(id, {
    page: 1,
    limit: PEDIDO_ITENS_PAGE_LIMIT,
  })
  const pages = Math.max(
    1,
    first.pages ?? Math.ceil(first.total / Math.max(first.limit, 1))
  )

  if (pages <= 1) {
    return first.data
  }

  const rest = await Promise.all(
    Array.from({ length: pages - 1 }, (_, index) =>
      listPedidoItens(id, {
        page: index + 2,
        limit: PEDIDO_ITENS_PAGE_LIMIT,
      })
    )
  )

  return first.data.concat(...rest.map((page) => page.data))
}

function toNumberList(value: string[] | string | undefined) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean)
  }

  if (typeof value === "string") {
    return value
      .split(/[\n,;]+/)
      .map((item) => item.trim())
      .filter(Boolean)
  }

  return []
}

export async function createPedido(
  payload: CreatePedidoRequest
): Promise<CreatePedidoResponse> {
  const body = {
    variante: payload.variante ?? "telegram_telefone",
    novos: toNumberList(payload.novos),
    reprocessar: toNumberList(payload.reprocessar),
    nao_reprocessar: toNumberList(payload.nao_reprocessar),
    reprocessar_recentes: Boolean(payload.reprocessar_recentes),
    meta: payload.meta ?? null,
    ...(payload.usar_preview !== undefined
      ? { usar_preview: payload.usar_preview }
      : {}),
  }

  const { data } = await authApi.post<CreatePedidoResponse>("/pedidos", body)

  return {
    pedido: data.pedido,
    credito: Number(data.credito),
    custo_estimado:
      data.custo_estimado === undefined || data.custo_estimado === null
        ? undefined
        : Number(data.custo_estimado),
  }
}

export async function exportPedido(
  id: number | string,
  formato: ExportFormato = "csv"
) {
  const { data, headers } = await authApi.get<Blob>(`/pedidos/${id}/export`, {
    params: { formato },
    responseType: "blob",
  })

  if (data.type.includes("application/json")) {
    const text = await data.text()
    let message = text || "Não foi possível exportar o pedido."

    try {
      const parsed = JSON.parse(text) as { erro?: string; message?: string }
      message = parsed.erro || parsed.message || message
    } catch {
      // mantém o texto bruto quando a API não devolve JSON válido
    }

    throw new Error(message)
  }

  const contentDisposition = headers["content-disposition"] as string | undefined
  const fileNameFromHeader = contentDisposition?.match(
    /filename\*?=(?:UTF-8''|")?([^\";]+)"?/i
  )?.[1]
  const decodedName = fileNameFromHeader
    ? decodeURIComponent(fileNameFromHeader.replace(/["']/g, "").trim())
    : null

  return {
    blob: data,
    fileName:
      decodedName || `pedido-${id}.${formato === "xlsx" ? "xlsx" : "csv"}`,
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
