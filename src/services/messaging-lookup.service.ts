import { env } from "@/env"
import type {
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

export async function lookupMessagingPhone(
  phone: string
): Promise<SimpleQueryResult> {
  const telegram = await lookupTelegramPhone(phone)

  return {
    id: telegram.phone,
    phone: telegram.phone,
    ddd: telegram.ddd,
    numero: telegram.numero,
    telegramStatus: telegram.telegramStatus,
    existsOnTelegram: telegram.existsOnTelegram,
    firstName: telegram.firstName,
    lastName: telegram.lastName,
    username: telegram.username,
    bio: telegram.bio,
    avatarUrl: telegram.avatarUrl,
    photoExpiresAt: telegram.photoExpiresAt,
    consultadoEm: telegram.consultadoEm,
  }
}
