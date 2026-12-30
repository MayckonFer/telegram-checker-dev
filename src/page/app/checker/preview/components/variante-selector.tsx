import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { moneyFormat, unitMoneyFormat } from '@/utils/money.util'
import type { CheckerVariante, ConfigVariante } from '@/types/numbercheck-api'

import { getVarianteLabel } from '../../constants'

type VarianteSelectorProps = {
  value: CheckerVariante
  variantes?: ConfigVariante[]
  disabled?: boolean
  onChange: (value: CheckerVariante) => void
}

function formatVariantePrice(option: ConfigVariante) {
  const bloco = Number(option.tamanho_bloco ?? 0)
  const precoBloco = Number(option.preco_por_bloco)

  if (bloco > 1 && Number.isFinite(precoBloco) && precoBloco > 0) {
    return `${unitMoneyFormat(precoBloco)} por bloco de ${bloco.toLocaleString('pt-BR')}`
  }

  return `${moneyFormat(option.preco_por_10k_brl)} por 10 mil números`
}

export function VarianteSelector({
  value,
  variantes,
  disabled,
  onChange,
}: VarianteSelectorProps) {
  const options = variantes ?? []

  if (options.length <= 1) return null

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
                  {formatVariantePrice(option)}
                </span>
              </span>
            </label>
          )
        })}
      </RadioGroup>
    </div>
  )
}
