import { ArrowDownRight, ArrowUpRight, X } from 'lucide-react'
import { toast } from 'sonner'

import { cn } from '@/lib/utils'
import { moneyFormat } from '@/utils/money.util'

type CreditMovementToastOptions = {
  direction: 'in' | 'out'
  amount: number
  reason: string
  balanceAfter?: number
}

export function showCreditMovementToast({
  direction,
  amount,
  reason,
  balanceAfter,
}: CreditMovementToastOptions) {
  const isOut = direction === 'out'
  const absoluteAmount = Math.abs(amount)

  if (!Number.isFinite(absoluteAmount) || absoluteAmount <= 0) {
    return
  }

  toast.custom(
    (id) => (
      <div
        className={cn(
          'flex w-full max-w-xs items-center gap-2.5 rounded-lg border bg-popover py-2 pr-1.5 pl-2.5 text-popover-foreground shadow-md',
          isOut ? 'border-red-500/30' : 'border-emerald-500/30',
        )}
        role="status"
      >
        <div
          className={cn(
            'flex size-7 shrink-0 items-center justify-center rounded-full',
            isOut
              ? 'bg-red-500/15 text-red-600 dark:text-red-400'
              : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
          )}
        >
          {isOut ? (
            <ArrowDownRight className="size-3.5 animate-credit-toast-out" strokeWidth={2.25} />
          ) : (
            <ArrowUpRight className="size-3.5 animate-credit-toast-in" strokeWidth={2.25} />
          )}
        </div>

        <div className="min-w-0 flex-1 leading-tight">
          <div className="flex items-baseline gap-1.5">
            <span
              className={cn(
                'text-sm font-semibold tabular-nums',
                isOut
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-emerald-600 dark:text-emerald-400',
              )}
            >
              {isOut ? '−' : '+'}
              {moneyFormat(absoluteAmount)}
            </span>
            {balanceAfter != null && Number.isFinite(balanceAfter) ? (
              <span className="text-[11px] tabular-nums text-muted-foreground">
                · {moneyFormat(balanceAfter)}
              </span>
            ) : null}
          </div>
          <p className="truncate text-[11px] text-muted-foreground">{reason}</p>
        </div>

        <button
          type="button"
          aria-label="Fechar"
          className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground/70 transition-colors hover:bg-muted hover:text-foreground"
          onClick={() => toast.dismiss(id)}
        >
          <X className="size-3.5" strokeWidth={2} />
        </button>
      </div>
    ),
    {
      id: `credit-movement-${direction}-${Date.now()}`,
      position: 'top-right',
      duration: 3000,
    },
  )
}
