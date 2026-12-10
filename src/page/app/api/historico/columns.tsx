import { Copy } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'

import { getCheckboxColumn } from '@/components/data-table/checkbox-column'
import { DataTableColumnHeader } from '@/components/data-table/column-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDateAndHours } from '@/utils/date-and-hours.util'
import { formatNumber } from '@/utils/format-number.util'

import type { ApiHistoryRecord } from './types'

const STATUS_LABELS = {
  success: 'Sucesso',
  error: 'Erro',
  processing: 'Processando',
} as const

const METHOD_VARIANTS = {
  GET: 'secondary',
  POST: 'default',
  DELETE: 'destructive',
} as const

export const apiHistoryColumns: ColumnDef<ApiHistoryRecord>[] = [
  getCheckboxColumn<ApiHistoryRecord>(),
  {
    accessorKey: 'endpoint',
    meta: { label: 'Endpoint' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Endpoint" />,
    filterFn: 'includesString',
    cell: ({ row }) => (
      <span className="font-mono text-xs text-foreground">{row.getValue<string>('endpoint')}</span>
    ),
  },
  {
    accessorKey: 'method',
    meta: { label: 'Método' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Método" />,
    cell: ({ row }) => {
      const method = row.getValue<ApiHistoryRecord['method']>('method')

      return <Badge variant={METHOD_VARIANTS[method]}>{method}</Badge>
    },
  },
  {
    accessorKey: 'status',
    meta: { label: 'Status' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
    cell: ({ row }) => {
      const status = row.getValue<ApiHistoryRecord['status']>('status')
      const statusCode = row.original.statusCode

      return (
        <div className="flex flex-col items-start gap-0.5">
          <Badge
            variant={
              status === 'success' ? 'default' : status === 'error' ? 'destructive' : 'secondary'
            }
          >
            {STATUS_LABELS[status]}
          </Badge>
          <span className="text-xs tabular-nums">{statusCode}</span>
        </div>
      )
    },
  },
  {
    accessorKey: 'credits',
    meta: { label: 'Créditos' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Créditos" />,
    cell: ({ row }) => (
      <span className="tabular-nums">{formatNumber(row.getValue<number>('credits'))}</span>
    ),
  },
  {
    accessorKey: 'createdAt',
    meta: { label: 'Data/Hora' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Data/Hora" />,
    cell: ({ row }) => formatDateAndHours(row.getValue<Date>('createdAt')),
  },
  {
    accessorKey: 'origin',
    meta: { label: 'Origem' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Origem" />,
    filterFn: 'includesString',
    cell: ({ row }) => (
      <span className="max-w-40 truncate font-mono text-xs">{row.getValue<string>('origin')}</span>
    ),
  },
  {
    id: 'actions',
    meta: { variant: 'actions', label: 'Ações' },
    enableHiding: false,
    header: () => <span className="sr-only">Ações</span>,
    cell: ({ row }) => (
      <div className="flex items-center">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={`Copiar origem de ${row.original.endpoint}`}
          onClick={() => {
            void navigator.clipboard.writeText(row.original.origin)
          }}
        >
          <Copy className="size-4" />
        </Button>
      </div>
    ),
  },
]
