const PROCESSAMENTO_STATUS_LABELS: Record<string, string> = {
  aguardando: 'Aguardando',
  pendente: 'Pendente',
  processando: 'Processando',
  executando: 'Processando',
  concluido: 'Concluído',
  concluida: 'Concluído',
  concluido_parcial: 'Concluído',
  finalizado: 'Finalizado',
  erro: 'Erro',
  falhou: 'Falhou',
  cancelado: 'Cancelado',
}

const PROCESSAMENTO_ACCESSIBLE_STATUSES = new Set([
  'concluido',
  'concluida',
  'concluido_parcial',
  'finalizado',
])

const PROCESSAMENTO_PENDING_STATUSES = new Set([
  'aguardando',
  'pendente',
  'processando',
  'executando',
])

const PROCESSAMENTO_FAILED_STATUSES = new Set(['erro', 'falhou', 'cancelado'])

export function formatProcessamentoStatus(status: string): string {
  const normalized = status.trim().toLowerCase()

  if (!normalized) {
    return '—'
  }

  return PROCESSAMENTO_STATUS_LABELS[normalized] ?? status
}

export function isProcessamentoPending(status: string): boolean {
  return PROCESSAMENTO_PENDING_STATUSES.has(status.trim().toLowerCase())
}

export function canAccessProcessamentoResults(status: string): boolean {
  return PROCESSAMENTO_ACCESSIBLE_STATUSES.has(status.trim().toLowerCase())
}

export function isProcessamentoFailed(status: string): boolean {
  return PROCESSAMENTO_FAILED_STATUSES.has(status.trim().toLowerCase())
}

export function isProcessamentoTerminal(status: string): boolean {
  return canAccessProcessamentoResults(status) || isProcessamentoFailed(status)
}
