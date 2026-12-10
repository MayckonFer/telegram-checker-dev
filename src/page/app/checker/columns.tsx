import { useState } from 'react'
import { endOfDay, startOfDay } from 'date-fns'
import { BarChart3, Download, Eye, Loader2 } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import type { DateRange } from 'react-day-picker'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { DataTableColumnHeader } from '@/components/data-table/column-header'
import { ExpirationCountdownBadge } from '@/components/expiration-countdown-badge'
import { HoverCard } from '@/components/hover-card'
import { ProcessamentoStatusCell } from '@/components/processamento-status-cell'
import { TruncatedHoverCell } from '@/components/simple-query/truncated-hover-cell'
import { Button } from '@/components/ui/button'
import { useCountdown } from '@/hooks/use-countdown'
import { getApiErrorMessage } from '@/lib/api-error'
import { downloadPedidoExport } from '@/services/pedidos.service'
import { formatDateAndHours } from '@/utils/date-and-hours.util'
import { canAccessProcessamentoResults } from '@/utils/format-processamento-status.util'
import { formatNumber } from '@/utils/format-number.util'
import { moneyFormat } from '@/utils/money.util'

import { getCheckerStatisticsPath, getCheckerViewPath } from './constants'
import type { CheckerFile } from './types'

function CheckerPedidoActions({ file }: { file: CheckerFile }) {
  const { isExpired } = useCountdown(file.expiresAt)
  const canAccess = canAccessProcessamentoResults(file.status) && !isExpired
  const [isDownloading, setIsDownloading] = useState(false)

  async function handleDownload() {
    if (!canAccess || isDownloading) return

    setIsDownloading(true)

    try {
      await downloadPedidoExport(file.id, 'csv')
      toast.success(`Download de "${file.fileName}" iniciado.`)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Não foi possível baixar o pedido.'))
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="flex h-8 min-h-8 items-center justify-end gap-1">
      <HoverCard content="Visualizar" side="top" closeDelay={0.5} openDelay={0.5}>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={`Visualizar ${file.fileName}`}
          disabled={!canAccess}
          asChild={canAccess}
        >
          {canAccess ? (
            <Link to={getCheckerViewPath(file.id)}>
              <Eye className="size-4" />
            </Link>
          ) : (
            <Eye className="size-4" />
          )}
        </Button>
      </HoverCard>

      <HoverCard content="Estatísticas" side="top" closeDelay={0.5} openDelay={0.5}>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={`Estatísticas de ${file.fileName}`}
          disabled={!canAccess}
          asChild={canAccess}
        >
          {canAccess ? (
            <Link to={getCheckerStatisticsPath(file.id)}>
              <BarChart3 className="size-4" />
            </Link>
          ) : (
            <BarChart3 className="size-4" />
          )}
        </Button>
      </HoverCard>

      <HoverCard
        content={isExpired ? 'Exportação expirada' : 'Download CSV'}
        side="top"
        closeDelay={0.5}
        openDelay={0.5}
      >
        <Button
          type="button"
          variant="default"
          size="icon-sm"
          aria-label={`Baixar ${file.fileName}`}
          disabled={!canAccess || isDownloading}
          onClick={() => void handleDownload()}
        >
          {isDownloading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
        </Button>
      </HoverCard>
    </div>
  )
}

function numberColumn(
  key: 'total' | 'fixos' | 'moveis' | 'ufs' | 'ddds' | 'whatsapp',
  label: string,
): ColumnDef<CheckerFile> {
  return {
    accessorKey: key,
    meta: { label },
    header: ({ column }) => <DataTableColumnHeader column={column} title={label} />,
    cell: ({ row }) => {
      const file = row.original

      if (!canAccessProcessamentoResults(file.status) && key !== 'total') return '—'

      return <span className="tabular-nums">{formatNumber(row.getValue<number>(key))}</span>
    },
  }
}

export function getCheckerColumns(): ColumnDef<CheckerFile>[] {
  return [
    {
      accessorKey: 'fileName',
      meta: { label: 'Pedido' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Pedido" />,
      filterFn: 'includesString',
      cell: ({ row }) => <TruncatedHoverCell value={row.getValue<string>('fileName')} />,
    },
    {
      accessorKey: 'varianteLabel',
      meta: { label: 'Variante' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Variante" />,
      filterFn: 'equalsString',
      cell: ({ row }) => (
        <span className="whitespace-nowrap">{row.original.varianteLabel}</span>
      ),
    },
    {
      accessorKey: 'createdAt',
      meta: { label: 'Data/Hora' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Data/Hora" />,
      filterFn: (row, columnId, filterValue: DateRange | undefined) => {
        if (!filterValue?.from) return true

        const date = new Date(row.getValue<Date>(columnId))
        const from = startOfDay(filterValue.from)
        const to = endOfDay(filterValue.to ?? filterValue.from)

        return date >= from && date <= to
      },
      cell: ({ row }) => (
        <span className="whitespace-nowrap">{formatDateAndHours(row.getValue<Date>('createdAt'))}</span>
      ),
    },
    {
      accessorKey: 'status',
      meta: { label: 'Status' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      filterFn: 'equalsString',
      cell: ({ row }) => (
        <ProcessamentoStatusCell
          status={row.getValue<string>('status')}
          progress={row.original.progress}
          processados={row.original.processados}
          total={row.original.total}
        />
      ),
    },
    {
      id: 'expiresAt',
      accessorKey: 'expiresAt',
      meta: { label: 'Exporta até' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Exporta até" />,
      cell: ({ row }) => <ExpirationCountdownBadge expiresAt={row.original.expiresAt} />,
    },
    numberColumn('total', 'Total'),
    numberColumn('moveis', 'Perfis'),
    numberColumn('fixos', 'Páginas'),
    numberColumn('whatsapp', 'Encontrados'),
    {
      accessorKey: 'gasto',
      meta: { label: 'Gasto' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Gasto" />,
      cell: ({ row }) => (
        <span className="whitespace-nowrap tabular-nums">{moneyFormat(row.original.gasto)}</span>
      ),
    },
    {
      id: 'actions',
      meta: { variant: 'actions', label: 'Ações' },
      enableHiding: false,
      header: () => <span className="sr-only">Ações</span>,
      cell: ({ row }) => <CheckerPedidoActions file={row.original} />,
    },
  ]
}
