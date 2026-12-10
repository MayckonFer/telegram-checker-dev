export const CHECKER_BASE = "/checker"

export const CHECKER_INPUT_TYPES = ["numero", "email"] as const
export type CheckerInputType = (typeof CHECKER_INPUT_TYPES)[number]

export const CHECKER_INPUT_TYPE_LABELS: Record<CheckerInputType, string> = {
  numero: "Número",
  email: "E-mail",
}

/** Fallback se GET /config ainda não respondeu. */
export const FILE_RETENTION_DAYS = 15

export const VARIANTE_LABELS: Record<string, string> = {
  telegram_simples: "Simples",
  telegram_avancado: "Avançado",
  // legado (pedidos antigos / mocks)
  whatsapp_simples: "Simples",
  whatsapp_avancado: "Avançado",
}

export function getVarianteLabel(variante: string) {
  return VARIANTE_LABELS[variante] ?? variante
}

export function getCheckerViewPath(fileId: string) {
  return `${CHECKER_BASE}/${fileId}`
}

export function getCheckerStatisticsPath(fileId: string) {
  return `${CHECKER_BASE}/${fileId}/statistics`
}

export function getCheckerNovoPath() {
  return `${CHECKER_BASE}/novo`
}

export function getCheckerInputNoun(inputType: CheckerInputType) {
  return inputType === "email" ? "e-mails" : "números"
}

export function getCheckerInputNounSingular(inputType: CheckerInputType) {
  return inputType === "email" ? "e-mail" : "número"
}

export const TELEGRAM_FOUND_LABELS = {
  sim: "Encontrado",
  nao: "Não encontrado",
  vazio: "Vazio",
} as const

/** @deprecated alias */
export const WHATSAPP_LABELS = TELEGRAM_FOUND_LABELS

export const CLASSIFICACAO_LABELS = {
  novo: "Novo",
  reprocessar: "Reprocessar",
  cache: "Cache",
} as const

export const TELEGRAM_ACCOUNT_LABELS = {
  profile: "Perfil",
  page: "Canal",
  none: "Não encontrado",
} as const

export const TELEGRAM_LOOKUP_LABELS = {
  found: "Encontrado no Telegram",
  not_resolved: "Número não encontrado no Telegram",
} as const

export const SIGNAL_LOOKUP_LABELS = {
  found: "Encontrado no Signal",
  not_found_or_private: "Número não encontrado no Signal",
} as const

/** @deprecated alias */
export const APLICATIVO_LABELS = {
  whatsapp: "Perfil",
  business: "Canal",
  nenhum: "Não encontrado",
  profile: "Perfil",
  page: "Canal",
  none: "Não encontrado",
} as const
