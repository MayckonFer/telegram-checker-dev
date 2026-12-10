import type { CheckerVariante, PreviewResponse } from '@/types/numbercheck-api'

import type { CheckerInputType } from './constants'

export type CheckerPreviewDraft = {
  file: File
  variante: CheckerVariante
  reprocessarRecentes: boolean
  preview: PreviewResponse
}

/**
 * Sessão em memória do preview (File não serializa bem).
 * Usada entre /checker → /checker/novo e, no Passo 5, na criação do pedido.
 */
let draft: CheckerPreviewDraft | null = null
let pendingFile: File | null = null
let pendingInputType: CheckerInputType = 'numero'

export function setCheckerPreviewPendingFile(
  file: File,
  inputType: CheckerInputType = 'numero',
) {
  pendingFile = file
  pendingInputType = inputType
}

export function consumeCheckerPreviewPendingFile() {
  const file = pendingFile
  const inputType = pendingInputType
  pendingFile = null
  pendingInputType = 'numero'
  return file ? { file, inputType } : null
}

export function setCheckerPreviewDraft(next: CheckerPreviewDraft) {
  draft = next
}

export function getCheckerPreviewDraft() {
  return draft
}

export function clearCheckerPreviewSession() {
  draft = null
  pendingFile = null
}
