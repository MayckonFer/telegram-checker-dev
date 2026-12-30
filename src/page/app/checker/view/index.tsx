import { ArrowLeft, BarChart3, Loader2 } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

import {
  DataTable,
  DataTablePagination,
  DataTableProvider,
  DataTableToolbar,
} from '@/components/data-table'
import { HoverCard } from '@/components/hover-card'
import { Button } from '@/components/ui/button'

import { CheckerBreadcrumb } from '../components/checker-breadcrumb'
import { FileNotFound } from '../components/file-not-found'
import { FileSummaryChips } from '../components/file-summary-chips'
import { CHECKER_BASE, getCheckerStatisticsPath } from '../constants'
import { CheckerResultsFilters } from './components/checker-results-filters'
import { DownloadBaseButton } from './components/download-base-button'
import { useCheckerPedidoController } from './controller'

export function CheckerView() {
  const { fileId = '' } = useParams()
  const {
    file,
    rows,
    columns,
    exportColumns,
    exportDiasLimite,
    isLoading,
    isError,
    canAccess,
    isExpired,
    isPending,
    notFound,
  } = useCheckerPedidoController(fileId)

  if (isLoading) {
    return (
      <div className="container mx-auto flex min-h-64 items-center justify-center gap-2 p-6 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
        <span className="text-sm">Carregando arquivo do pedido...</span>
      </div>
    )
  }

  if (notFound || !file) {
    return <FileNotFound />
  }

  if (isPending) {
    return (
      <div className="container mx-auto space-y-6 p-6">
        <div className="flex items-center justify-between">
          <CheckerBreadcrumb page="view" fileName={file.fileName} />
          <Button variant="outline" size="sm" asChild>
            <Link to={CHECKER_BASE}>
              <ArrowLeft className="size-4" />
              Voltar
            </Link>
          </Button>
        </div>
        <div className="rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-6 text-sm">
          <p className="font-medium text-amber-900 dark:text-amber-200">
            Pedido ainda em processamento
          </p>
          <p className="mt-1 text-amber-800/80 dark:text-amber-200/70">
            Status: {file.rawStatus}
            {typeof file.progress === 'number' ? ` · ${file.progress}%` : ''}. Os resultados
            aparecem quando o pedido for finalizado.
          </p>
        </div>
      </div>
    )
  }

  if (!canAccess) {
    return <FileNotFound />
  }

  return (
    <div className="container mx-auto space-y-6 p-6">
      <div className="flex items-center justify-between">
        <CheckerBreadcrumb page="view" fileName={file.fileName} />

        <Button variant="outline" size="sm" asChild>
          <Link to={CHECKER_BASE}>
            <ArrowLeft className="size-4" />
            Voltar
          </Link>
        </Button>
      </div>

      {isExpired ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          O prazo de exportação deste pedido expirou ({exportDiasLimite} dias). A visualização
          do arquivo não está mais disponível.
        </div>
      ) : null}

      {isError ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          Não foi possível baixar o arquivo de resultados deste pedido.
        </div>
      ) : null}

      <DataTableProvider
        columns={columns}
        data={rows}
        options={{
          pagination: { pageSize: 20 },
          sorting: true,
          filtering: true,
          columnVisibility: true,
          rowSelection: true,
        }}
      >
        <div className="space-y-6">
          <CheckerResultsFilters columns={exportColumns} />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <FileSummaryChips file={file} />

            <div className="flex shrink-0 items-center gap-2">
              <HoverCard content="Estatísticas" side="top" closeDelay={0.5} openDelay={0.5}>
                <Button variant="outline" size="icon-sm" asChild>
                  <Link
                    to={getCheckerStatisticsPath(file.id)}
                    aria-label={`Estatísticas de ${file.fileName}`}
                  >
                    <BarChart3 className="size-4" />
                  </Link>
                </Button>
              </HoverCard>
              <DownloadBaseButton
                fileId={file.id}
                fileName={file.fileName}
                disabled={isExpired}
                disabledReason={`Exportação disponível por ${exportDiasLimite} dias após a criação.`}
              />
              <DataTableToolbar showSearch={false} />
            </div>
          </div>

          <DataTable
            emptyMessage="Nenhum número encontrado."
            emptyDescription="Ajuste os filtros para visualizar outros resultados."
          />
          <DataTablePagination />
        </div>
      </DataTableProvider>
    </div>
  )
}
