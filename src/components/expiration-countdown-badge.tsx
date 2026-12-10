import { Timer } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { pad2, useCountdown } from '@/hooks/use-countdown'
import { cn } from '@/lib/utils'

type ExpirationCountdownBadgeProps = {
  expiresAt?: string | Date | null
  /** compact = tabela; detailed = página de visualizar */
  variant?: 'compact' | 'detailed'
  className?: string
}

export function ExpirationCountdownBadge({
  expiresAt,
  variant = 'compact',
  className,
}: ExpirationCountdownBadgeProps) {
  const { days, hours, minutes, seconds, isExpired, hasTarget, totalMs } =
    useCountdown(expiresAt)

  if (!hasTarget) {
    return (
      <span className={cn('text-sm text-muted-foreground', className)}>—</span>
    )
  }

  const isUrgent = !isExpired && totalMs < 24 * 60 * 60 * 1000

  if (isExpired) {
    return (
      <Badge
        variant="outline"
        className={cn(
          'gap-1 border-destructive/30 bg-destructive/10 font-medium text-destructive',
          className,
        )}
      >
        <Timer className="size-3.5" aria-hidden />
        Expirado
      </Badge>
    )
  }

  if (variant === 'detailed') {
    const units = [
      { label: 'dias', value: days },
      { label: 'horas', value: hours },
      { label: 'min', value: minutes },
      { label: 'seg', value: seconds },
    ]

    return (
      <div
        className={cn(
          'inline-flex items-center gap-3 rounded-lg border px-3 py-2',
          isUrgent
            ? 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200'
            : 'border-border bg-muted/40 text-foreground',
          className,
        )}
        role="timer"
        aria-live="polite"
        aria-label={`Expira em ${days} dias, ${hours} horas, ${minutes} minutos e ${seconds} segundos`}
      >
        <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <Timer className="size-3.5 shrink-0" aria-hidden />
          Expira em
        </div>
        <div className="flex items-center gap-2">
          {units.map((unit, index) => (
            <div key={unit.label} className="flex items-center gap-2">
              <div className="min-w-10 text-center">
                <p className="font-mono text-lg font-semibold tabular-nums leading-none">
                  {pad2(unit.value)}
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                  {unit.label}
                </p>
              </div>
              {index < units.length - 1 ? (
                <span className="pb-3 font-mono text-sm text-muted-foreground">:</span>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        'gap-1 whitespace-nowrap font-mono text-xs tabular-nums',
        isUrgent
          ? 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200'
          : 'border-border bg-muted/50 text-foreground',
        className,
      )}
      role="timer"
      aria-live="polite"
      aria-label={`Expira em ${days} dias, ${hours} horas, ${minutes} minutos e ${seconds} segundos`}
    >
      <Timer className="size-3.5 shrink-0" aria-hidden />
      <span>
        {days}d {pad2(hours)}h {pad2(minutes)}m {pad2(seconds)}s
      </span>
    </Badge>
  )
}
