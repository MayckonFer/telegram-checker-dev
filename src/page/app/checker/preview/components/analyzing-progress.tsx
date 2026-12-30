import { FileSearch } from 'lucide-react'

import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

import {
  getAnalyzingProgressLabel,
  useSimulatedProgress,
} from '../hooks/use-simulated-progress'

type AnalyzingProgressProps = {
  active: boolean
  fileName?: string | null
  className?: string
}

export function AnalyzingProgress({ active, fileName, className }: AnalyzingProgressProps) {
  const progress = useSimulatedProgress({ active })
  const label = getAnalyzingProgressLabel(progress)

  return (
    <div
      className={cn(
        'flex min-h-56 flex-col justify-center gap-5 rounded-md border border-border/70 bg-muted/10 px-6 py-8',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
          <FileSearch className="size-5" aria-hidden />
        </div>
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-medium">Analisando arquivo</p>
          <p className="truncate text-xs text-muted-foreground">
            {fileName ?? 'Validando números, cache e custo estimado'}
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-end justify-between gap-3">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-sm font-semibold tabular-nums tracking-tight text-foreground">
            {progress}%
          </p>
        </div>

        <Progress
          value={progress}
          aria-label={`Progresso da análise: ${progress}%`}
          className="h-2.5"
          indicatorClassName="duration-300"
        />
      </div>
    </div>
  )
}
