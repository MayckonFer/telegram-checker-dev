let pendingReason: string | null = null
let pendingReasonExpiresAt = 0

/** Define a origem da próxima movimentação de créditos (gasto ou entrada). */
export function setPendingCreditReason(reason: string, ttlMs = 120_000) {
  const trimmed = reason.trim()

  if (!trimmed) return

  pendingReason = trimmed
  pendingReasonExpiresAt = Date.now() + ttlMs
}

export function consumePendingCreditReason(): string | null {
  if (!pendingReason) return null

  if (Date.now() > pendingReasonExpiresAt) {
    pendingReason = null
    return null
  }

  const reason = pendingReason
  pendingReason = null
  pendingReasonExpiresAt = 0

  return reason
}
