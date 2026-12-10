import type { PedidoContato } from "@/types/numbercheck-api"

import { normalizeTelegramProfile } from "../utils/normalize-telegram-profile"
import type {
  CheckerPhoneResult,
  ContatoClassificacaoUI,
  TelegramFoundStatus,
} from "../types"

function parsePerfil(valor: string) {
  const normalized = normalizeTelegramProfile(valor)
  const handle = normalized ?? (valor.replace(/^@/, "").trim() || valor)

  return {
    ddd: "",
    numero: handle,
  }
}

function mapEncontrado(encontrado: string | null | undefined): TelegramFoundStatus {
  const normalized = String(encontrado ?? "")
    .trim()
    .toLowerCase()

  if (normalized === "sim" || normalized === "true" || normalized === "1")
    return "sim"
  if (
    normalized === "nao" ||
    normalized === "não" ||
    normalized === "false" ||
    normalized === "0"
  ) {
    return "nao"
  }

  return "vazio"
}

function mapClassificacao(value: string): ContatoClassificacaoUI {
  const normalized = value.trim().toLowerCase()

  if (normalized === "nao_reprocessar") return "cache"
  if (
    normalized === "novo" ||
    normalized === "reprocessar" ||
    normalized === "cache"
  ) {
    return normalized
  }

  return normalized || "novo"
}

export function mapPedidoContatoToResult(
  contato: PedidoContato
): CheckerPhoneResult {
  const { ddd, numero } = parsePerfil(contato.valor)
  const verificadoEmRaw = contato.verificacao?.verificado_em
  const verificadoEm = verificadoEmRaw ? new Date(verificadoEmRaw) : null

  return {
    id: String(contato.id),
    valor: contato.valor,
    ddd,
    numero,
    whatsapp: mapEncontrado(contato.verificacao?.encontrado),
    classificacao: mapClassificacao(String(contato.classificacao ?? "")),
    verificadoEm:
      verificadoEm && !Number.isNaN(verificadoEm.getTime())
        ? verificadoEm
        : null,
    statusItem: contato.status_item || "—",
  }
}

export function mapPedidoContatos(contatos: PedidoContato[] | undefined) {
  return (contatos ?? []).map(mapPedidoContatoToResult)
}
