import { env } from "@/env"
import type {
  SignalLookupStatus,
  SimpleQueryResult,
  TelegramLookupStatus,
} from "@/page/app/checker/types"
import { removeCaracteres } from "@/utils/remove-caracteres.util"

type LookupErrorBody = {
  success?: boolean
  error?: { message?: string | null } | null
  message?: string | null
}

type TelegramLookupResponse = {
  success: boolean
  request_id?: string
  data?: {
    phone: string
    platform?: string
    status: TelegramLookupStatus | string
    exists_on_telegram?: boolean
    profile?: {
      first_name?: string | null
      last_name?: string | null
      username?: string | null
      bio?: string | null
      has_photo?: boolean | null
    } | null
    checked_at?: string | null
    photo?: {
      available?: boolean
      url?: string | null
      expires_at?: string | null
      resolution?: string | null
    } | null
  } | null
  error?: { message?: string | null } | null
}

type SignalLookupResponse = {
  success: boolean
  request_id?: string
  data?: {
    phone: string
    platform?: string
    status: SignalLookupStatus | string
    exists_on_signal?: boolean
    checked_at?: string | null
    warnings?: unknown[]
  } | null
  error?: { message?: string | null } | null
}

function lookupHeaders() {
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    Authorization: `Bearer ${env.VITE_EVOLUTION_API_KEY}`,
  }
}

/** Corpo da API: E.164 com + (outros países) ou dígitos (BR ganha +55 no backend). */
function toLookupPhone(phone: string) {
  const trimmed = phone.trim()
  if (trimmed.startsWith("+")) return trimmed
  return removeCaracteres(trimmed)
}

function splitPhoneParts(phone: string) {
  const digits = removeCaracteres(phone)
  const national = digits.startsWith("55") ? digits.slice(2) : digits
  return {
    phoneDigits: digits,
    ddd: national.slice(0, 2),
    numero: national.slice(2),
  }
}

function textOrEmpty(value: string | null | undefined) {
  return value?.trim() ?? ""
}

async function parseLookupError(response: Response, fallback: string) {
  try {
    const json = (await response.json()) as LookupErrorBody
    return (
      json.error?.message?.trim() ||
      json.message?.trim() ||
      fallback
    )
  } catch {
    return fallback
  }
}

export async function lookupTelegramPhone(
  phone: string
): Promise<
  Pick<
    SimpleQueryResult,
    | "phone"
    | "ddd"
    | "numero"
    | "telegramStatus"
    | "existsOnTelegram"
    | "firstName"
    | "lastName"
    | "username"
    | "bio"
    | "avatarUrl"
    | "photoExpiresAt"
    | "consultadoEm"
  >
> {
  const lookupPhone = toLookupPhone(phone)
  const response = await fetch(
    `${env.VITE_EVOLUTION_API_BASE}/v1/telegram/lookup`,
    {
      method: "POST",
      headers: lookupHeaders(),
      body: JSON.stringify({ phone: lookupPhone }),
    }
  )

  if (!response.ok) {
    throw new Error(
      await parseLookupError(
        response,
        "Não foi possível consultar este número no Telegram."
      )
    )
  }

  const json = (await response.json()) as TelegramLookupResponse

  if (!json.success || !json.data) {
    throw new Error(
      json.error?.message?.trim() ||
        "Não foi possível consultar este número no Telegram."
    )
  }

  const data = json.data
  const { phoneDigits, ddd, numero } = splitPhoneParts(data.phone || lookupPhone)
  const status: TelegramLookupStatus =
    data.status === "found" ? "found" : "not_resolved"
  const profile = data.profile
  const photoUrl =
    data.photo?.available && data.photo.url ? data.photo.url : null

  return {
    phone: phoneDigits,
    ddd,
    numero,
    telegramStatus: status,
    existsOnTelegram: data.exists_on_telegram === true || status === "found",
    firstName: textOrEmpty(profile?.first_name),
    lastName: textOrEmpty(profile?.last_name),
    username: textOrEmpty(profile?.username),
    bio: textOrEmpty(profile?.bio),
    avatarUrl: photoUrl,
    photoExpiresAt: data.photo?.expires_at ?? null,
    consultadoEm: data.checked_at ?? null,
  }
}

export async function lookupSignalPhone(phone: string): Promise<{
  phone: string
  signalStatus: SignalLookupStatus
  existsOnSignal: boolean
  consultadoEm: string | null
}> {
  const lookupPhone = toLookupPhone(phone)
  const response = await fetch(
    `${env.VITE_EVOLUTION_API_BASE}/v1/signal/lookup`,
    {
      method: "POST",
      headers: lookupHeaders(),
      body: JSON.stringify({ phone: lookupPhone }),
    }
  )

  if (!response.ok) {
    throw new Error(
      await parseLookupError(
        response,
        "Não foi possível consultar este número no Signal."
      )
    )
  }

  const json = (await response.json()) as SignalLookupResponse

  if (!json.success || !json.data) {
    throw new Error(
      json.error?.message?.trim() ||
        "Não foi possível consultar este número no Signal."
    )
  }

  const data = json.data
  const status: SignalLookupStatus =
    data.status === "found" ? "found" : "not_found_or_private"

  return {
    phone: removeCaracteres(data.phone || lookupPhone),
    signalStatus: status,
    existsOnSignal: data.exists_on_signal === true || status === "found",
    consultadoEm: data.checked_at ?? null,
  }
}

export async function lookupMessagingPhone(
  phone: string
): Promise<SimpleQueryResult> {
  const [telegramResult, signalResult] = await Promise.allSettled([
    lookupTelegramPhone(phone),
    lookupSignalPhone(phone),
  ])

  if (telegramResult.status === "rejected" && signalResult.status === "rejected") {
    const telegramError =
      telegramResult.reason instanceof Error
        ? telegramResult.reason.message
        : null
    throw new Error(
      telegramError?.trim() || "Não foi possível consultar este número."
    )
  }

  const { phoneDigits, ddd, numero } = splitPhoneParts(phone)
  const telegram =
    telegramResult.status === "fulfilled" ? telegramResult.value : null
  const signal =
    signalResult.status === "fulfilled" ? signalResult.value : null

  return {
    id: telegram?.phone || signal?.phone || phoneDigits,
    phone: telegram?.phone || signal?.phone || phoneDigits,
    ddd: telegram?.ddd || ddd,
    numero: telegram?.numero || numero,
    telegramStatus: telegram?.telegramStatus ?? "not_resolved",
    existsOnTelegram: telegram?.existsOnTelegram ?? false,
    firstName: telegram?.firstName ?? "",
    lastName: telegram?.lastName ?? "",
    username: telegram?.username ?? "",
    bio: telegram?.bio ?? "",
    avatarUrl: telegram?.avatarUrl ?? null,
    photoExpiresAt: telegram?.photoExpiresAt ?? null,
    signalStatus: signal?.signalStatus ?? "not_found_or_private",
    existsOnSignal: signal?.existsOnSignal ?? false,
    consultadoEm: telegram?.consultadoEm ?? signal?.consultadoEm ?? null,
  }
}
