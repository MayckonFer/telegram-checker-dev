import { ArrowLeft, Construction, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type UnderConstructionProps = {
  title: string
  progress?: number
  backHref?: string
  backLabel?: string
  description?: string
  footer?: string
  className?: string
}

export function UnderConstruction({
  title,
  progress = 35,
  backHref = '/',
  backLabel = 'Voltar',
  description = 'Estamos trabalhando nesta funcionalidade.\nEm breve ela estará disponível.',
  footer = 'Nossa equipe está trabalhando para trazer essa funcionalidade para você. Agradecemos sua paciência!',
  className,
}: UnderConstructionProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress))

  return (
    <div
      className={cn(
        'flex min-h-[calc(100vh-12rem)] w-full flex-col items-center justify-center gap-6 px-4 py-10',
        className,
      )}
    >
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-card px-8 py-10 text-center shadow-xs">
        <div className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full bg-primary/15 ring-1 ring-primary/25">
          <Wrench className="size-3.5 text-primary" aria-hidden="true" />
        </div>

        <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-primary/15 ring-1 ring-primary/20">
          <Construction className="size-9 text-primary" aria-hidden="true" />
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>

        <div className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <Construction className="size-3.5 text-primary" aria-hidden="true" />
          <span>Em construção</span>
        </div>

        <p className="mx-auto mt-4 max-w-sm whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>

        <div className="mt-8 space-y-2 text-left">
          <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>Progresso do desenvolvimento</span>
            <span className="tabular-nums">{clampedProgress}% concluído</span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={clampedProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progresso do desenvolvimento"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500"
              style={{ width: `${clampedProgress}%` }}
            />
          </div>
        </div>

        <Button variant="outline" className="mt-8 w-full" asChild>
          <Link to={backHref}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            {backLabel}
          </Link>
        </Button>
      </div>

      <p className="max-w-md text-center text-sm text-muted-foreground">{footer}</p>
    </div>
  )
}
