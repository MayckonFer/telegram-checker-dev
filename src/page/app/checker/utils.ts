export function isCheckerFileExpired(expiresAt?: string | Date | null) {
  if (expiresAt == null || expiresAt === '') return false

  const expiration =
    expiresAt instanceof Date ? expiresAt : new Date(expiresAt)

  if (Number.isNaN(expiration.getTime())) return false

  return expiration.getTime() <= Date.now()
}

/** Formata o número sem DDD: 999998888 → 99999-8888 / 32451890 → 3245-1890 */
export function formatPhoneNumber(numero: string) {
  const digits = numero.replace(/\D/g, '')

  if (digits.length === 9) return `${digits.slice(0, 5)}-${digits.slice(5)}`
  if (digits.length === 8) return `${digits.slice(0, 4)}-${digits.slice(4)}`

  return digits
}

export function formatFileSizeMb(bytes: number) {
  if (!bytes) return '0 MB'

  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`
}
