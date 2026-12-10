import { cn } from '@/lib/utils'

import type { PreviewWizardStep } from '../utils'

const STEPS: { id: PreviewWizardStep; label: string }[] = [
  { id: 'arquivo', label: 'Arquivo' },
  { id: 'analise', label: 'Análise' },
  { id: 'confirmar', label: 'Confirmar' },
]

const ORDER: PreviewWizardStep[] = ['arquivo', 'analise', 'confirmar']

type WizardStepsProps = {
  current: PreviewWizardStep
}

export function WizardSteps({ current }: WizardStepsProps) {
  const currentIndex = ORDER.indexOf(current)

  return (
    <ol className="flex flex-wrap items-center gap-2 text-sm">
      {STEPS.map((step, index) => {
        const active = step.id === current
        const done = index < currentIndex

        return (
          <li key={step.id} className="flex items-center gap-2">
            {index > 0 ? <span className="text-muted-foreground">/</span> : null}
            <span
              className={cn(
                'inline-flex items-center gap-2 rounded-md px-2 py-1',
                active && 'bg-primary/10 font-medium text-primary',
                done && !active && 'text-foreground',
                !done && !active && 'text-muted-foreground',
              )}
            >
              <span
                className={cn(
                  'flex size-5 items-center justify-center rounded-full text-[11px] tabular-nums',
                  active || done
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground',
                )}
              >
                {index + 1}
              </span>
              {step.label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
