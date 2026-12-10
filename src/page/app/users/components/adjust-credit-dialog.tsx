import { useState } from 'react'
import { Coins, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { moneyFormat } from '@/utils/money.util'

import type { User } from '../types'

type AdjustCreditDialogProps = {
  user: User
  isAdjusting?: boolean
  onAdjust: (userId: string, valor: number, observacao?: string) => Promise<void>
}

export function AdjustCreditDialog({
  user,
  isAdjusting = false,
  onAdjust,
}: AdjustCreditDialogProps) {
  const [open, setOpen] = useState(false)
  const [valor, setValor] = useState('')
  const [observacao, setObservacao] = useState('')

  const parsedValor = Number(valor)
  const canSubmit = Number.isFinite(parsedValor) && parsedValor !== 0

  function handleOpenChange(nextOpen: boolean) {
    if (isAdjusting) return
    setOpen(nextOpen)
    if (nextOpen) {
      setValor('')
      setObservacao('')
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSubmit) return

    try {
      await onAdjust(user.id, parsedValor, observacao.trim() || undefined)
      setOpen(false)
    } catch {
      // Erro já tratado no controller
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={`Ajustar crédito de ${user.name}`}
        >
          <Coins className="size-4" />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ajustar crédito</DialogTitle>
          <DialogDescription>
            Saldo atual de {user.name}: {moneyFormat(user.credito)}
          </DialogDescription>
        </DialogHeader>

        <form id={`adjust-credit-${user.id}`} className="space-y-4" onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={`adjust-credit-valor-${user.id}`}>Valor (+ ou −)</FieldLabel>
              <Input
                id={`adjust-credit-valor-${user.id}`}
                type="number"
                step="0.01"
                value={valor}
                placeholder="Ex.: 10 ou -5"
                required
                onChange={(event) => setValor(event.target.value)}
              />
              <FieldDescription>Use valor positivo para crédito e negativo para débito.</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor={`adjust-credit-obs-${user.id}`}>Observação</FieldLabel>
              <Textarea
                id={`adjust-credit-obs-${user.id}`}
                value={observacao}
                placeholder="Motivo do ajuste (opcional)"
                rows={3}
                onChange={(event) => setObservacao(event.target.value)}
              />
            </Field>
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isAdjusting}
            onClick={() => setOpen(false)}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form={`adjust-credit-${user.id}`}
            disabled={isAdjusting || !canSubmit}
          >
            {isAdjusting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Ajustando…
              </>
            ) : (
              'Confirmar ajuste'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
