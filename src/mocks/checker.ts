import { addDays } from "date-fns"

import {
  FILE_RETENTION_DAYS,
  getVarianteLabel,
  type CheckerInputType,
} from "@/page/app/checker/constants"
import type {
  CheckerFile,
  CheckerFileStatus,
  CheckerPhoneResult,
  SimpleQueryResult,
  StatsFromAPI,
} from "@/page/app/checker/types"

const BASE_DDD_MOVEL: Record<string, number> = {
  "11": 2600,
  "21": 1300,
  "31": 900,
  "41": 700,
  "51": 600,
  "61": 450,
  "71": 420,
  "81": 380,
  "85": 350,
  "62": 300,
  "19": 200,
}

const BASE_DDD_FIXO: Record<string, number> = {
  "11": 420,
  "21": 210,
  "31": 150,
  "41": 120,
  "51": 100,
  "61": 80,
  "71": 70,
  "81": 60,
  "85": 50,
  "62": 40,
}

const BASE_UF_MOVEL: Record<string, number> = {
  SP: 2800,
  RJ: 1300,
  MG: 900,
  PR: 700,
  RS: 600,
  DF: 450,
  BA: 420,
  PE: 380,
  CE: 350,
  GO: 300,
}

const BASE_UF_FIXO: Record<string, number> = {
  SP: 420,
  RJ: 210,
  MG: 150,
  PR: 120,
  RS: 100,
  DF: 80,
  BA: 70,
  PE: 60,
  CE: 50,
  GO: 40,
}

const BASE_FIDELIDADE: Record<string, number> = {
  "Pré-pago": 4100,
  "Pós-pago": 3000,
  Controle: 1000,
  Corporativo: 60,
  Outros: 40,
}

function scaleRecord(
  record: Record<string, number>,
  factor: number,
  keys: number
) {
  return Object.fromEntries(
    Object.entries(record)
      .slice(0, keys)
      .map(([key, value]) => [key, Math.max(1, Math.round(value * factor))])
  )
}

function mergeRecords(a: Record<string, number>, b: Record<string, number>) {
  const merged: Record<string, number> = { ...a }

  for (const [key, value] of Object.entries(b)) {
    merged[key] = (merged[key] ?? 0) + value
  }

  return merged
}

function sumRecord(record: Record<string, number>) {
  return Object.values(record).reduce((total, value) => total + value, 0)
}

function buildStats(factor: number, keys: number): StatsFromAPI {
  const ddd_movel = scaleRecord(BASE_DDD_MOVEL, factor, keys)
  const ddd_fixo = scaleRecord(BASE_DDD_FIXO, factor, keys)
  const uf_movel = scaleRecord(BASE_UF_MOVEL, factor, keys)
  const uf_fixo = scaleRecord(BASE_UF_FIXO, factor, keys)
  const movel = sumRecord(ddd_movel)
  const fixo = sumRecord(ddd_fixo)
  const valid = movel + fixo
  const invalid = Math.round(valid * 0.05)

  return {
    total: valid + invalid,
    valid,
    invalid,
    movel,
    fixo,
    ddd: mergeRecords(ddd_movel, ddd_fixo),
    ddd_movel,
    ddd_fixo,
    uf: mergeRecords(uf_movel, uf_fixo),
    uf_movel,
    uf_fixo,
    fidelidade: scaleRecord(BASE_FIDELIDADE, movel / 8200, 5),
  }
}

function buildFile(options: {
  id: string
  fileName: string
  size: number
  createdAt: string
  status: CheckerFileStatus
  progress?: number
  factor: number
  keys: number
  whatsappRate?: number
  inputType?: CheckerInputType
  /** Se informado, sobrescreve createdAt + FILE_RETENTION_DAYS */
  expiresAt?: string
}): CheckerFile {
  const {
    id,
    fileName,
    size,
    createdAt,
    status,
    progress,
    factor,
    keys,
    whatsappRate = 0.72,
    inputType = "numero",
    expiresAt,
  } = options
  const isDone = status === "concluido"
  const stats = isDone ? buildStats(factor, keys) : {}
  const createdAtDate = new Date(createdAt)

  const total = stats.total ?? Math.round(10000 * factor)
  const variante = "whatsapp_simples"

  return {
    id,
    fileName,
    inputType,
    variante,
    varianteLabel: getVarianteLabel(variante),
    size,
    createdAt: createdAtDate,
    expiresAt: expiresAt
      ? new Date(expiresAt)
      : addDays(createdAtDate, FILE_RETENTION_DAYS),
    uploadStatus: status === "erro" ? "erro" : "concluido",
    status,
    progress,
    processados:
      status === "processando"
        ? Math.round(total * ((progress ?? 0) / 100))
        : total,
    total,
    anatel: stats.valid ?? 0,
    fixos: stats.fixo ?? 0,
    moveis: stats.movel ?? 0,
    ufs: stats.uf ? Object.keys(stats.uf).length : 0,
    ddds: stats.ddd ? Object.keys(stats.ddd).length : 0,
    whatsapp: Math.round((stats.movel ?? 0) * whatsappRate),
    gasto: 0,
    rawStatus: status,
    stats,
  }
}

export const MOCK_CHECKER_FILES: CheckerFile[] = [
  buildFile({
    id: "check-1",
    fileName: "base-telegram-novembro.xlsx",
    size: 2_457_600,
    createdAt: "2026-11-10T14:20:00",
    status: "concluido",
    factor: 1,
    keys: 11,
  }),
  buildFile({
    id: "check-2",
    fileName: "leads-campanha-emails.csv",
    size: 812_000,
    createdAt: "2026-11-09T10:05:00",
    status: "concluido",
    factor: 0.4,
    keys: 8,
    whatsappRate: 0.68,
    inputType: "email",
  }),
  buildFile({
    id: "check-3",
    fileName: "clientes-vip-emails.csv",
    size: 148_500,
    createdAt: "2026-11-08T16:40:00",
    status: "concluido",
    factor: 0.08,
    keys: 5,
    whatsappRate: 0.81,
    inputType: "email",
  }),
  buildFile({
    id: "check-4",
    fileName: "lista-prospeccao-sp.xlsx",
    size: 1_048_576,
    createdAt: "2026-11-11T09:12:00",
    status: "processando",
    progress: 64,
    factor: 0.3,
    keys: 3,
  }),
  buildFile({
    id: "check-5",
    fileName: "emails-invalidos.csv",
    size: 32_000,
    createdAt: "2026-11-06T18:30:00",
    status: "erro",
    factor: 0.01,
    keys: 1,
    inputType: "email",
  }),
  buildFile({
    id: "check-6",
    fileName: "base-expirada-outubro.xlsx",
    size: 980_000,
    createdAt: "2026-10-20T11:00:00",
    status: "concluido",
    factor: 0.55,
    keys: 7,
    whatsappRate: 0.7,
    expiresAt: "2026-10-27T11:00:00",
  }),
]

export function getMockCheckerFile(fileId: string) {
  return MOCK_CHECKER_FILES.find((file) => file.id === fileId)
}

export const MOCK_CHECKER_PHONE_RESULTS: CheckerPhoneResult[] = [
  {
    id: "p-1",
    valor: "usuario.exemplo",
    ddd: "",
    numero: "usuario.exemplo",
    whatsapp: "sim",
    classificacao: "novo",
    verificadoEm: new Date("2026-11-10T14:30:00"),
    statusItem: "ok",
  },
  {
    id: "p-2",
    valor: "marca.oficial",
    ddd: "",
    numero: "marca.oficial",
    whatsapp: "sim",
    classificacao: "reprocessar",
    verificadoEm: new Date("2026-11-10T14:31:00"),
    statusItem: "ok",
  },
  {
    id: "p-3",
    valor: "perfil.inativo",
    ddd: "",
    numero: "perfil.inativo",
    whatsapp: "nao",
    classificacao: "cache",
    verificadoEm: new Date("2026-11-01T10:00:00"),
    statusItem: "ok",
  },
]

export function buildMockSimpleQueryResult(phone: string): SimpleQueryResult {
  const digits = phone.replace(/\D/g, "") || "5562992580656"
  const national = digits.startsWith("55") ? digits.slice(2) : digits

  return {
    id: digits,
    phone: digits,
    ddd: national.slice(0, 2),
    numero: national.slice(2),
    telegramStatus: "found",
    existsOnTelegram: true,
    firstName: "Usuário",
    lastName: "Exemplo",
    username: "usuario.exemplo",
    bio: "Bio de exemplo",
    avatarUrl: null,
    photoExpiresAt: null,
    signalStatus: "found",
    existsOnSignal: true,
    consultadoEm: new Date().toISOString(),
  }
}
