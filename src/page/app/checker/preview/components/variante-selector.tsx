import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { moneyFormat } from '@/utils/money.util'
import type { CheckerVariante, ConfigVariante } from '@/types/numbercheck-api'

import { getVarianteLabel } from '../../constants'

type VarianteSelectorProps = {
  value: CheckerVariante
  variantes?: ConfigVariante[]
  disabled?: boolean
  onChange: (value: CheckerVariante) => void
}

export function VarianteSelector({
  value,
  variantes,
  disabled,
  onChange,
}: VarianteSelectorProps) {
  const options =
    variantes && variantes.length > 0
      ? variantes
      : [
          { nome: 'whatsapp_simples', task_type: 'ws', preco_por_10k_usd: 0.7 },
          { nome: 'whatsapp_avancado', task_type: 'ws_advanced', preco_por_10k_usd: 1 },
        ]

  return (
    <div className="space-y-3">
      <Label>Variante da verificação</Label>
      <RadioGroup
        value={value}
        disabled={disabled}
        onValueChange={(next) => onChange(next as CheckerVariante)}
        className="grid gap-3 sm:grid-cols-2"
      >
        {options.map((option) => {
          const optionValue = String(option.nome) as CheckerVariante

          return (
            <label
              key={optionValue}
              className="flex cursor-pointer items-start gap-3 rounded-md border border-border/70 bg-background px-3 py-3 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
            >
              <RadioGroupItem value={optionValue} className="mt-0.5" />
              <span className="space-y-0.5">
                <span className="block text-sm font-medium">
                  {getVarianteLabel(optionValue)}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {moneyFormat(option.preco_por_10k_usd)} por 10 mil perfis
                </span>
              </span>
            </label>
          )
        })}
      </RadioGroup>
    </div>
  )
}
