import type { CSSProperties } from 'react'
import { AlertTriangle } from 'lucide-react'

import { cn } from '@/lib/utils'

type PreviewWarningsProps = {
  warnings: string[]
  className?: string
  style?: CSSProperties
}

/** Remove travessões e normaliza espaços vindos da API. */
export function sanitizeWarningText(value: string) {
  return value
    .replace(/[—–−]/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function splitWarning(warning: string): { title?: string; body: string } {
  const cleaned = sanitizeWarningText(warning)
  const match = cleaned.match(/^([^:=]{1,40})\s*[=:]\s*(.+)$/)

  if (!match) {
    return { body: cleaned }
  }

  return {
    title: match[1].trim(),
    body: match[2].trim(),
  }
}

export function PreviewWarnings({ warnings, className, style }: PreviewWarningsProps) {
  if (warnings.length === 0) return null

  return (
    <div
      style={style}
      className={cn(
        'flex min-h-0 flex-col overflow-hidden rounded-md border border-amber-500/30 bg-amber-500/10',
        className,
      )}
    >
      <div className="flex shrink-0 items-center gap-2 border-b border-amber-500/20 px-3 py-2.5">
        <span className="flex size-7 items-center justify-center rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300">
          <AlertTriangle className="size-3.5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
            Atenção antes de confirmar
          </p>
          <p className="text-[11px] text-amber-800/70 dark:text-amber-200/60">
            Revise estes pontos da análise
          </p>
        </div>
      </div>

      <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        {warnings.map((warning) => {
          const { title, body } = splitWarning(warning)

          return (
            <li
              key={warning}
              className="rounded-md border border-amber-500/15 bg-background/40 px-3 py-2.5"
            >
              {title ? (
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                  {title}
                </p>
              ) : null}
              <p
                className={cn(
                  'text-sm leading-relaxed text-amber-950/85 dark:text-amber-50/85',
                  title && 'mt-1',
                )}
              >
                {body}
              </p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
