import { Loader2 } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/utils/format-number.util'
import { isProcessamentoPending } from '@/utils/format-processamento-status.util'
import { getProcessamentoStatusBadgeProps } from '@/utils/processamento-status-badge.util'

type ProcessamentoStatusCellProps = {
  status: string
  /** Progresso 0-100 (quando disponível diretamente) */
  progress?: number | null
  processados?: number | null
  total?: number | null
  errorText?: string | null
  className?: string
}

function resolvePercent({
  progress,
  processados,
  total,
}: {
  progress?: number | null
  processados?: number | null
  total?: number | null
}) {
  if (typeof progress === 'number' && Number.isFinite(progress)) {
    return Math.min(100, Math.max(0, Math.round(progress)))
  }

  if (typeof processados === 'number' && typeof total === 'number' && total > 0) {
    return Math.min(100, Math.max(0, Math.round((processados / total) * 100)))
  }

  return null
}

export function ProcessamentoStatusCell({
  status,
  progress,
  processados,
  total,
  className,
}: ProcessamentoStatusCellProps) {
  const badge = getProcessamentoStatusBadgeProps(status)
  const pending = isProcessamentoPending(status)
  const percent = resolvePercent({ progress, processados, total })
  const showCounts = typeof processados === 'number' && typeof total === 'number' && total > 0

  if (!pending) {
    return (
      <div className={cn('flex min-w-[140px] items-start', className)}>
        <Badge variant="outline" className={badge.className}>
          {badge.label}
        </Badge>
      </div>
    )
  }

  const displayPercent = percent ?? 0
  const waitingProgress = percent === null && !showCounts

  return (
    <div className={cn('flex min-w-[180px] flex-col items-stretch gap-1.5', className)}>
      <div className="flex items-center justify-between">
        <Badge variant="outline" className={cn(badge.className, 'gap-1')}>
          <Loader2 className="size-3 animate-spin" aria-hidden="true" />
          {badge.label}
        </Badge>
        {!waitingProgress ? (
          <span className="text-xs font-semibold tabular-nums text-foreground">
            {displayPercent}%
          </span>
        ) : null}
      </div>

      <div className="w-full max-w-[200px] space-y-1">
        <Progress
          value={displayPercent}
          aria-label={
            waitingProgress ? 'Processamento em andamento' : `Progresso: ${displayPercent}%`
          }
          className={cn('h-1.5', waitingProgress && 'animate-pulse')}
        />
        <p className="text-[11px] tabular-nums text-muted-foreground">
          {showCounts ? (
            <>
              <span className="font-medium text-foreground">{formatNumber(processados)}</span>
              <span> / {formatNumber(total)} processados</span>
            </>
          ) : (
            'Aguardando progresso...'
          )}
        </p>
      </div>
    </div>
  )
}
