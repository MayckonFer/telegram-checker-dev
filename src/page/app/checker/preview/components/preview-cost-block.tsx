import { ArrowRight, Coins, Loader2 } from 'lucide-react'

import { moneyFormat, unitMoneyFormat } from '@/utils/money.util'
import type { CustoEstimado } from '@/types/numbercheck-api'

type PreviewCostBlockProps = {
  credito: number
  custo: CustoEstimado | null
  quantidade: number
  isEstimating?: boolean
}

function formatCount(value: number | null | undefined) {
  return Number(value ?? 0).toLocaleString('pt-BR')
}

export function PreviewCostBlock({
  credito,
  custo,
  quantidade,
  isEstimating,
}: PreviewCostBlockProps) {
  const estimated = Number(custo?.custo_estimado_brl ?? 0)
  const after = Number(credito ?? 0) - estimated
  const minimoCobranca = custo?.minimo_cobranca
  const quantidadeCobravel = custo?.quantidade_cobravel
  const precoPor10k = custo?.preco_por_10k_brl
  const tamanhoBloco = Number(custo?.tamanho_bloco ?? 0)
  const precoPorBloco = Number(custo?.preco_por_bloco)
  const blocosCobrados = custo?.blocos_cobrados
  const usaBloco =
    tamanhoBloco > 1 && Number.isFinite(precoPorBloco) && precoPorBloco > 0
  const showDetails =
    custo != null &&
    (minimoCobranca != null ||
      quantidadeCobravel != null ||
      precoPor10k != null ||
      usaBloco)

  return (
    <div className="space-y-3 rounded-md border border-border/70 bg-muted/15 p-4">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Coins className="size-4 text-yellow-500" aria-hidden />
        Custo estimado
        {isEstimating ? <Loader2 className="size-3.5 animate-spin text-muted-foreground" /> : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <p className="text-xs text-muted-foreground">Saldo atual</p>
          <p className="mt-1 text-base font-semibold tabular-nums">
            {moneyFormat(Number(credito ?? 0))}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">
            Custo ({formatCount(quantidade)} números)
          </p>
          <p className="mt-1 text-base font-semibold tabular-nums text-red-600 dark:text-red-400">
            − {moneyFormat(estimated)}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Saldo após</p>
          <p
            className={`mt-1 text-base font-semibold tabular-nums ${
              after < 0 ? 'text-destructive' : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {moneyFormat(after)}
          </p>
        </div>
      </div>

      {showDetails ? (
        <p className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
          <span>Mín. cobrança: {formatCount(minimoCobranca)}</span>
          <ArrowRight className="size-3" aria-hidden />
          <span>
            Cobrável: {formatCount(quantidadeCobravel)}
            {usaBloco
              ? ` · ${unitMoneyFormat(precoPorBloco)} / bloco de ${formatCount(tamanhoBloco)}`
              : ` · ${moneyFormat(Number(precoPor10k ?? 0))} / 10k`}
            {usaBloco && typeof blocosCobrados === 'number'
              ? ` · ${formatCount(blocosCobrados)} bloco(s)`
              : ''}
          </span>
        </p>
      ) : null}
    </div>
  )
}
