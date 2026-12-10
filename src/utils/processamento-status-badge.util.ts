import { cn } from '@/lib/utils'
import {
  canAccessProcessamentoResults,
  formatProcessamentoStatus,
  isProcessamentoFailed,
  isProcessamentoPending,
} from '@/utils/format-processamento-status.util'

export function getProcessamentoStatusBadgeClassName(status: string) {
  if (canAccessProcessamentoResults(status)) {
    return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
  }

  if (isProcessamentoFailed(status)) {
    return 'border-red-500/30 bg-red-500/10 text-red-500'
  }

  if (isProcessamentoPending(status)) {
    return 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400'
  }

  return 'border-border bg-muted/40 text-muted-foreground'
}

export function getProcessamentoStatusBadgeProps(status: string) {
  return {
    label: formatProcessamentoStatus(status),
    className: cn(
      'font-medium',
      getProcessamentoStatusBadgeClassName(status),
    ),
  }
}
