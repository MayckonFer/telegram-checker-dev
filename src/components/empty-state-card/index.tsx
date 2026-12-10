import { FileSearch, Globe, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { PAGE_ICON_CLASSNAME } from '@/components/page-breadcrumb'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

export { useLoadingReveal } from './use-loading-reveal'

type EmptyStateCardProps = {
  title?: string
  description?: string
  icon?: LucideIcon
  isLoading?: boolean
  /** Título exibido no estado de loading */
  loadingTitle?: string
  /** Ícone exibido no estado de loading */
  loadingIcon?: LucideIcon
  /** Classes extras do ícone de loading (ex.: animate-pulse) */
  loadingIconClassName?: string
  /** Exibe barra e percentual no loading (padrão: true) */
  showLoadingProgress?: boolean
  /**
   * Quando true, a request já terminou e a barra deve ir a 100%
   * antes de chamar onFinalizeComplete.
   */
  shouldFinalize?: boolean
  onFinalizeComplete?: () => void
  className?: string
}

function useSearchProgress({
  isLoading,
  shouldFinalize,
  onFinalizeComplete,
}: {
  isLoading: boolean
  shouldFinalize: boolean
  onFinalizeComplete?: () => void
}) {
  const [progress, setProgress] = useState(0)
  const completedRef = useRef(false)
  const progressRef = useRef(0)

  useEffect(() => {
    progressRef.current = progress
  }, [progress])

  useEffect(() => {
    if (!isLoading) {
      setProgress(0)
      progressRef.current = 0
      completedRef.current = false
      return
    }

    completedRef.current = false

    if (shouldFinalize) {
      const from = Math.max(progressRef.current, 8)
      const start = performance.now()
      const durationMs = Math.max(240, 420 - from * 2)
      let frameId = 0

      setProgress(from)

      const tick = (now: number) => {
        const ratio = Math.min(1, (now - start) / durationMs)
        const next = from + (100 - from) * ratio
        setProgress(next)

        if (ratio < 1) {
          frameId = window.requestAnimationFrame(tick)
          return
        }

        setProgress(100)
        if (!completedRef.current) {
          completedRef.current = true
          window.setTimeout(() => onFinalizeComplete?.(), 280)
        }
      }

      frameId = window.requestAnimationFrame(tick)
      return () => window.cancelAnimationFrame(frameId)
    }

    setProgress((current) => (current > 0 ? current : 8))

    const intervalId = window.setInterval(() => {
      setProgress((current) => {
        if (current >= 90) return current
        const remaining = 92 - current
        const step = Math.max(0.35, remaining * 0.06)
        return Math.min(90, Number((current + step).toFixed(1)))
      })
    }, 160)

    return () => window.clearInterval(intervalId)
  }, [isLoading, shouldFinalize, onFinalizeComplete])

  return Math.min(100, Math.round(progress))
}

export function EmptyStateCard({
  title = 'Nenhuma consulta realizada',
  description,
  icon: Icon = FileSearch,
  isLoading = false,
  loadingTitle = 'Buscando dados...',
  loadingIcon: LoadingIcon = Globe,
  loadingIconClassName = 'animate-pulse',
  showLoadingProgress = true,
  shouldFinalize = false,
  onFinalizeComplete,
  className,
}: EmptyStateCardProps) {
  const progress = useSearchProgress({
    isLoading: isLoading && showLoadingProgress,
    shouldFinalize: shouldFinalize && showLoadingProgress,
    onFinalizeComplete: showLoadingProgress ? onFinalizeComplete : undefined,
  })

  useEffect(() => {
    if (!isLoading || showLoadingProgress || !shouldFinalize) return

    const timeoutId = window.setTimeout(() => onFinalizeComplete?.(), 280)
    return () => window.clearTimeout(timeoutId)
  }, [isLoading, showLoadingProgress, shouldFinalize, onFinalizeComplete])

  return (
    <div
      className={cn(
        'flex min-h-56 w-full flex-col items-center justify-center gap-3 rounded-lg border border-border bg-card px-6 py-12 text-center',
        className,
      )}
    >
      {isLoading ? (
        <>
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10">
            <LoadingIcon
              className={cn('size-5 shrink-0 text-primary', loadingIconClassName)}
              aria-hidden="true"
            />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-semibold tracking-tight text-foreground">
              {loadingTitle}
            </h3>
            {showLoadingProgress ? (
              <p className="text-sm tabular-nums text-muted-foreground">{progress}%</p>
            ) : null}
          </div>
          {showLoadingProgress ? (
            <div className="w-full max-w-xs space-y-1">
              <Progress value={progress} aria-label={`Progresso da busca: ${progress}%`} />
            </div>
          ) : null}
        </>
      ) : (
        <>
          <Icon className={cn(PAGE_ICON_CLASSNAME, 'size-5')} aria-hidden="true" />
          <div className="space-y-1.5">
            <h3 className="text-base font-semibold tracking-tight text-foreground">{title}</h3>
            {description ? (
              <p className="mx-auto max-w-md text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
        </>
      )}
    </div>
  )
}
