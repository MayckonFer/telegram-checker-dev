import type { CheckerInputType } from "./constants"

export type CheckerFileStatus =
  | "aguardando"
  | "pendente"
  | "processando"
  | "concluido"
  | "finalizado"
  | "erro"
  | "cancelado"

/** Formato usado nos gráficos de estatísticas. */
export type StatsFromAPI = {
  ddd?: Record<string, number>
  ddd_fixo?: Record<string, number>
  ddd_movel?: Record<string, number>
  fixo?: number
  invalid?: number
  movel?: number
  total?: number
  valid?: number
  uf?: Record<string, number>
  uf_fixo?: Record<string, number>
  uf_movel?: Record<string, number>
  fidelidade?: Record<string, number>
  /** Perfis encontrados no Telegram. */
  whatsapp?: number
  gasto?: number
}

/** Item da lista de pedidos do Checker. */
export type CheckerFile = {
  id: string
  fileName: string
  inputType: CheckerInputType
  variante: string
  varianteLabel: string
  size?: number
  createdAt: Date
  expiresAt: Date
  status: CheckerFileStatus
  progress?: number
  processados: number
  total: number
  fixos: number
  moveis: number
  ufs: number
  ddds: number
  /** Quantidade encontrada no Telegram. */
  whatsapp: number
  gasto: number
  rawStatus: string
  anatel?: number
  uploadStatus?: CheckerFileStatus
  stats: StatsFromAPI
}

export type TelegramFoundStatus = "sim" | "nao" | "vazio"
/** @deprecated use TelegramFoundStatus */
export type WhatsappStatus = TelegramFoundStatus

export type ContatoClassificacaoUI = "novo" | "reprocessar" | "cache" | string

export type TelegramAccountTipo = "profile" | "page" | "none"
/** @deprecated */
export type AplicativoTipo = TelegramAccountTipo

export type TelegramLookupStatus = "found" | "not_resolved"

/** Resultado de linha na consulta em massa. */
export type CheckerPhoneResult = {
  id: string
  /** Valor bruto consultado (URL, @user ou id). */
  valor: string
  /** Username / handle normalizado. */
  numero: string
  /** Mantido para compatibilidade de filtros legados (vazio no Telegram). */
  ddd: string
  /** Perfil encontrado no Telegram. */
  whatsapp: TelegramFoundStatus
  classificacao: ContatoClassificacaoUI
  verificadoEm: Date | null
  statusItem: string
}

/** Linha do arquivo exportado (GET /pedidos/:id/export). */
export type PedidoExportRow = {
  id: string
  [column: string]: string
}

/** Resultado da consulta simples por telefone (Telegram). */
export type SimpleQueryResult = {
  id: string
  phone: string
  ddd: string
  numero: string
  telegramStatus: TelegramLookupStatus
  existsOnTelegram: boolean
  firstName: string
  lastName: string
  username: string
  bio: string
  avatarUrl: string | null
  photoExpiresAt: string | null
  consultadoEm: string | null
}
