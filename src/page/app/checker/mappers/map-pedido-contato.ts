import type { PedidoItem } from "@/types/numbercheck-api"

import { normalizeTelegramProfile } from "../utils/normalize-telegram-profile"
import type {
  CheckerPhoneResult,
  ContatoClassificacaoUI,
  TelegramFoundStatus,
} from "../types"

function parseValor(valor: string) {
  const trimmed = valor.trim()
  const digits = trimmed.replace(/\D/g, "")

  // Variante telegram_telefone: valor é E.164 / dígitos.
  if (digits.length >= 10 && digits.length >= trimmed.replace(/\s+/g, "").length * 0.8) {
    const national =
      digits.startsWith("55") && digits.length >= 12 ? digits.slice(2) : digits
    const ddd = national.length >= 10 ? national.slice(0, 2) : ""
    const local = ddd ? national.slice(2) : national

    return {
      ddd,
      numero: local,
    }
  }

  const normalized = normalizeTelegramProfile(trimmed)
  const handle = normalized ?? (trimmed.replace(/^@/, "").trim() || trimmed)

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
  contato: PedidoItem
): CheckerPhoneResult {
  const { ddd, numero } = parseValor(contato.valor)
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

export function mapPedidoContatos(contatos: PedidoItem[] | undefined) {
  return (contatos ?? []).map(mapPedidoContatoToResult)
}
