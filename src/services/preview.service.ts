import { authApi } from "@/lib/axios"
import { appendJsonField, multipartRequestConfig } from "@/lib/multipart"
import type {
  ParseFileResponse,
  PreviewRequest,
  PreviewResponse,
} from "@/types/numbercheck-api"

import { normalizeCusto } from "./config.service"

type ParseFileApiResponse = {
  arquivo?: string
  total?: number
  numeros?: string[]
  valores?: string[]
  excel_notacao_cientifica?: number
  aviso_excel?: string | null
  canal?: string
  tipo_entrada?: string
}

function normalizePreview(data: PreviewResponse): PreviewResponse {
  const resumo = data.resumo ?? ({} as PreviewResponse["resumo"])
  const minimo =
    Number(resumo.minimo_numeros ?? resumo.minimo_linhas ?? 0) || 0

  return {
    ...data,
    canal: data.canal ?? "telegram",
    task_type: data.task_type ?? "tg",
    ufs_mapa: data.ufs_mapa ?? {},
    ddds_mapa: data.ddds_mapa ?? {},
    invalidos: data.invalidos ?? [],
    fixos: data.fixos ?? [],
    novos: data.novos ?? [],
    elegiveis_reprocessar: data.elegiveis_reprocessar ?? [],
    recentes: data.recentes ?? [],
    entrada: data.entrada ?? {
      tamanho_arquivo: 0,
      total_linhas: 0,
      upload_ok: false,
    },
    resumo: {
      ...resumo,
      minimo_numeros: minimo,
      minimo_linhas: Number(resumo.minimo_linhas ?? minimo) || minimo,
      custo: normalizeCusto({
        variante: data.variante,
        ...(typeof resumo.custo === "object" && resumo.custo
          ? resumo.custo
          : {}),
      }),
    },
  }
}

export async function parsePreviewFile(file: File): Promise<ParseFileResponse> {
  const form = new FormData()
  form.append("file", file)

  const { data } = await authApi.post<ParseFileApiResponse>(
    "/preview/parse-file",
    form,
    multipartRequestConfig(),
  )

  const numeros = data.numeros ?? data.valores ?? []

  return {
    arquivo: data.arquivo ?? file.name,
    total: Number(data.total ?? numeros.length) || 0,
    numeros,
    excel_notacao_cientifica: Number(data.excel_notacao_cientifica ?? 0) || 0,
    aviso_excel: data.aviso_excel ?? null,
  }
}

export async function createPreview(
  payload: PreviewRequest,
): Promise<PreviewResponse> {
  const form = new FormData()

  if (payload.file) {
    form.append("file", payload.file)
  }

  appendJsonField(form, "variante", payload.variante ?? "telegram_telefone")

  if (payload.numeros !== undefined) {
    if (Array.isArray(payload.numeros)) {
      appendJsonField(form, "numeros", payload.numeros)
    } else {
      form.append("numeros", payload.numeros)
    }
  }

  const { data } = await authApi.post<PreviewResponse>(
    "/preview",
    form,
    multipartRequestConfig(),
  )

  return normalizePreview(data)
}
