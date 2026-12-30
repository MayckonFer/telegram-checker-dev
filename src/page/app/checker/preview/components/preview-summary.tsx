import { formatNumber } from '@/utils/format-number.util'
import type { PreviewResponse } from '@/types/numbercheck-api'

type PreviewSummaryProps = {
  preview: PreviewResponse
  quantidadeEnvio: number
  reprocessarRecentes: boolean
}

const METRICS: {
  key: string
  label: string
  getValue: (preview: PreviewResponse, opts: { quantidadeEnvio: number; reprocessarRecentes: boolean }) => number
}[] = [
  {
    key: 'total',
    label: 'Enviados',
    getValue: (preview) => preview.resumo.total_enviados,
  },
  {
    key: 'invalidos',
    label: 'Inválidos',
    getValue: (preview) => preview.resumo.invalidos,
  },
  {
    key: 'fixos',
    label: 'Fixos',
    getValue: (preview) => preview.resumo.fixos,
  },
  {
    key: 'moveis',
    label: 'Móveis',
    getValue: (preview) => preview.resumo.moveis,
  },
  {
    key: 'novos',
    label: 'Novos',
    getValue: (preview) => preview.resumo.novos ?? preview.novos.length,
  },
  {
    key: 'reprocessar',
    label: 'Reprocessar',
    getValue: (preview) =>
      preview.resumo.elegiveis_reprocessar ?? preview.elegiveis_reprocessar.length,
  },
  {
    key: 'recentes',
    label: 'Cache recente',
    getValue: (preview) => preview.resumo.recentes ?? preview.recentes.length,
  },
  {
    key: 'envio',
    label: 'A enviar',
    getValue: (_preview, opts) => opts.quantidadeEnvio,
  },
  {
    key: 'ufs',
    label: 'UFs',
    getValue: (preview) => preview.resumo.ufs_unicas,
  },
  {
    key: 'ddds',
    label: 'DDDs',
    getValue: (preview) => preview.resumo.ddds_unicos,
  },
]

export function PreviewSummary({
  preview,
  quantidadeEnvio,
  reprocessarRecentes,
}: PreviewSummaryProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {METRICS.map((metric) => (
        <div
          key={metric.key}
          className="rounded-md border border-border/70 bg-muted/20 px-3 py-2.5"
        >
          <p className="text-xs text-muted-foreground">{metric.label}</p>
          <p className="mt-1 text-lg font-semibold tabular-nums tracking-tight">
            {formatNumber(
              metric.getValue(preview, { quantidadeEnvio, reprocessarRecentes }),
            )}
          </p>
        </div>
      ))}
    </div>
  )
}
