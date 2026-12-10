/**
 * Aceita URL do Telegram (t.me / telegram.me), @username ou username.
 * Retorna handle normalizado ou null se inválido.
 */
export function normalizeTelegramProfile(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  let value = trimmed

  try {
    if (/^https?:\/\//i.test(value)) {
      const url = new URL(value)
      const host = url.hostname.replace(/^www\./i, "").toLowerCase()
      if (
        !host.includes("t.me") &&
        !host.includes("telegram.me") &&
        !host.includes("telegram.org")
      ) {
        return null
      }
      value = url.pathname
    }
  } catch {
    return null
  }

  value = value.replace(/^\/+/, "").replace(/\/+$/, "")

  const parts = value.split("/").filter(Boolean)
  let handle = parts[parts.length - 1] ?? ""

  if (parts[0]?.toLowerCase() === "s" && parts[1]) {
    handle = parts[1]
  }

  handle = handle.replace(/^@/, "").split("?")[0]?.split("#")[0] ?? ""

  if (!handle || handle.length < 2) return null
  if (!/^[a-zA-Z0-9_]+$/.test(handle)) return null

  return handle
}

export function buildTelegramProfileUrl(handle: string) {
  return `https://t.me/${handle.replace(/^@/, "")}`
}
