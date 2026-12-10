import { ArrowLeft, Loader2 } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { canAccessProcessamentoResults } from '@/utils/format-processamento-status.util'
import { formatNumber } from '@/utils/format-number.util'
import { moneyFormat } from '@/utils/money.util'

import { CheckerBreadcrumb } from '../components/checker-breadcrumb'
import { FileNotFound } from '../components/file-not-found'
import { getCheckerViewPath } from '../constants'
import { useCheckerPedidoController } from '../view/controller'
import { ChartCard } from './components/chart-card'
import { StatsBarChart, StatsPieChart } from './components/charts'
import { buildPhoneStatsData, CHART_COLORS } from './utils'

export function CheckerStatistics() {
  const { fileId = '' } = useParams()
  const { file, isLoading, notFound, canAccess } = useCheckerPedidoController(fileId)

  if (isLoading) {
    return (
      <div className="container mx-auto flex min-h-64 items-center justify-center gap-2 p-6 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
        <span className="text-sm">Carregando estatísticas...</span>
      </div>
    )
  }

  if (notFound || !file || !canAccessProcessamentoResults(file.status) || !canAccess) {
    return <FileNotFound />
  }

  const stats = file.stats
  const statsData = buildPhoneStatsData(stats)
  const hasMoveis = (stats.movel ?? 0) > 0
  const hasFixos = (stats.fixo ?? 0) > 0

  return (
    <div className="container mx-auto space-y-6 p-6">
      <div className="flex items-center justify-between">
        <CheckerBreadcrumb page="statistics" fileName={file.fileName} fileId={file.id} />

        <Button variant="outline" size="sm" asChild>
          <Link to={getCheckerViewPath(file.id)}>
            <ArrowLeft className="size-4" />
            Voltar
          </Link>
        </Button>
      </div>

      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight">
          Estatísticas: {file.fileName}
        </h2>
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <span>Variante: {file.varianteLabel}</span>
          <span>Total: {formatNumber(stats.total ?? file.total)} registros</span>
          <span>Encontrados: {formatNumber(file.whatsapp)}</span>
          <span>Gasto: {moneyFormat(file.gasto)}</span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Tipo: Páginas x Perfis"
          subtitle={`Total: ${formatNumber((stats.fixo ?? 0) + (stats.movel ?? 0))}`}
          hasData={statsData.fixosMoveis.some((item) => item.value > 0)}
        >
          <StatsPieChart data={statsData.fixosMoveis} colors={[CHART_COLORS[1], CHART_COLORS[0]]} />
        </ChartCard>

        <ChartCard
          title="Perfis encontrados"
          subtitle={`Encontrados: ${formatNumber(file.whatsapp)} · processados: ${formatNumber(file.total)}`}
          hasData={file.total > 0}
        >
          <StatsPieChart
            data={[
              { name: 'Encontrados', value: file.whatsapp },
              {
                name: 'Não encontrados',
                value: Math.max(0, file.total - file.whatsapp),
              },
            ]}
            colors={[CHART_COLORS[0], CHART_COLORS[2]]}
          />
        </ChartCard>
      </div>

      {hasMoveis ? (
        <section className="space-y-4">
          <h3 className="text-md font-semibold tracking-tight">
            Perfis ({formatNumber(stats.movel)})
          </h3>
          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="UFs (legado)" hasData={statsData.ufsMoveis.length > 0}>
              <StatsBarChart data={statsData.ufsMoveis} categoryKey="uf" />
            </ChartCard>
            <ChartCard title="DDDs (legado)" hasData={statsData.dddsMoveis.length > 0}>
              <StatsBarChart data={statsData.dddsMoveis} categoryKey="ddd" />
            </ChartCard>
          </div>
        </section>
      ) : null}

      {hasFixos && !hasMoveis ? (
        <section className="space-y-4">
          <h3 className="text-md font-semibold tracking-tight">
            Páginas ({formatNumber(stats.fixo)})
          </h3>
          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="UFs (legado)" hasData={statsData.ufsFixos.length > 0}>
              <StatsBarChart data={statsData.ufsFixos} categoryKey="uf" color={CHART_COLORS[1]} />
            </ChartCard>
            <ChartCard title="DDDs (legado)" hasData={statsData.dddsFixos.length > 0}>
              <StatsBarChart data={statsData.dddsFixos} categoryKey="ddd" color={CHART_COLORS[1]} />
            </ChartCard>
          </div>
        </section>
      ) : null}
    </div>
  )
}
