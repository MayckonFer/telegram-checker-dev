import type {
  ParseFileResponse,
  PreviewRequest,
  PreviewResponse,
} from "@/types/numbercheck-api"

import { estimarCusto } from "./config.service"

function delay(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function parsePreviewFile(file: File): Promise<ParseFileResponse> {
  await delay()
  return {
    arquivo: file.name,
    total: 3,
    numeros: ["5511999998888", "5521998761234", "5541991234567"],
    excel_notacao_cientifica: 0,
    aviso_excel: null,
  }
}

export async function createPreview(
  payload: PreviewRequest
): Promise<PreviewResponse> {
  await delay(600)

  const numeros = Array.isArray(payload.numeros)
    ? payload.numeros
    : typeof payload.numeros === "string"
      ? payload.numeros.split(/[\n,;]+/).map((n) => n.trim()).filter(Boolean)
      : ["5511999998888", "5521998761234", "5541991234567"]

  const variante = payload.variante ?? "whatsapp_simples"
  const custo = await estimarCusto({
    variante,
    quantidade: numeros.length,
  })

  return {
    variante,
    canal: "whatsapp",
    task_type: "lookup_simple",
    resumo: {
      total_enviados: numeros.length,
      invalidos: 0,
      contato_valido: numeros.length,
      fixos: 0,
      moveis: numeros.length,
      novos: numeros.length,
      elegiveis_reprocessar: 0,
      recentes: 0,
      ddds_unicos: 3,
      ufs_unicas: 3,
      sem_cadup: 0,
      custo,
      cache_dias: 7,
      minimo_numeros: 1,
      excel_notacao_cientifica: 0,
      sem_55_prefixados: 0,
    },
    ufs_mapa: { SP: 1, RJ: 1, PR: 1 },
    ddds_mapa: { "11": 1, "21": 1, "41": 1 },
    invalidos: [],
    fixos: [],
    novos: numeros.map((normalizado) => ({
      normalizado,
      ddd: normalizado.replace(/\D/g, "").slice(-11, -9) || null,
      uf: null,
      canal: "whatsapp",
      encontrado: null,
      ultima_extracao: null,
    })),
    elegiveis_reprocessar: [],
    recentes: [],
    entrada: {
      tamanho_arquivo: payload.file?.size ?? 0,
      total_linhas: numeros.length,
      upload_ok: true,
    },
  }
}
