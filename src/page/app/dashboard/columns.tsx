import { endOfDay, startOfDay } from 'date-fns'
import type { ColumnDef } from '@tanstack/react-table'
import { Eye } from 'lucide-react'
import type { DateRange } from 'react-day-picker'
import { Link } from 'react-router-dom'

import { DataTableColumnHeader } from '@/components/data-table/column-header'
import { HoverCard } from '@/components/hover-card'
import { PAGE_ICON_CLASSNAME } from '@/components/page-breadcrumb'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatDateAndHours } from '@/utils/date-and-hours.util'

import type { ConsultationStatus, RecentConsultation } from './types'

export const CONSULTATION_TYPE_LABELS = {
  lote: 'Lote',
  simples: 'Simples',
} as const

export const CONSULTATION_STATUS_LABELS: Record<ConsultationStatus, string> = {
  completed: 'Concluída',
  processing: 'Processando',
  error: 'Erro',
}

const STATUS_CLASSNAMES: Record<ConsultationStatus, string> = {
  completed: 'border-transparent bg-primary text-primary-foreground',
  processing: 'border-transparent bg-secondary text-secondary-foreground',
  error: 'border-transparent bg-destructive text-white',
}

export const recentConsultationsColumns: ColumnDef<RecentConsultation>[] = [
  {
    accessorKey: 'type',
    meta: { label: 'Tipo' },
    enableSorting: false,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Tipo" className="text-md" />
    ),
    filterFn: (row, columnId, filterValue) => {
      if (!filterValue) return true
      return row.getValue(columnId) === filterValue
    },
    cell: ({ row }) => CONSULTATION_TYPE_LABELS[row.original.type],
  },
  {
    accessorKey: 'fileName',
    meta: { label: 'Arquivo' },
    enableSorting: false,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Arquivo" className="text-md" />
    ),
    filterFn: 'includesString',
    cell: ({ row }) => (
      <span className="max-w-60 truncate">{row.getValue<string>('fileName')}</span>
    ),
  },
  {
    accessorKey: 'createdAt',
    meta: { label: 'Data/Hora' },
    enableSorting: true,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Data/Hora" className="text-md" />
    ),
    filterFn: (row, columnId, filterValue: DateRange | undefined) => {
      if (!filterValue?.from) return true

      const date = new Date(row.getValue<Date>(columnId))
      const from = startOfDay(filterValue.from)
      const to = endOfDay(filterValue.to ?? filterValue.from)

      return date >= from && date <= to
    },
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        {formatDateAndHours(row.getValue<Date>('createdAt'))}
      </span>
    ),
  },
  {
    accessorKey: 'status',
    meta: { label: 'Status' },
    enableSorting: false,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" className="text-md" />
    ),
    filterFn: (row, columnId, filterValue) => {
      if (!filterValue) return true
      return row.getValue(columnId) === filterValue
    },
    cell: ({ row }) => {
      const status = row.original.status

      return (
        <Badge variant="outline" className={cn(STATUS_CLASSNAMES[status])}>
          {CONSULTATION_STATUS_LABELS[status]}
        </Badge>
      )
    },
  },
  {
    id: 'actions',
    meta: { variant: 'actions', label: 'Ações' },
    enableSorting: false,
    enableHiding: false,
    header: () => <span className="sr-only">Ações</span>,
    cell: ({ row }) => {
      const item = row.original
      const href = `/checker/${item.id}`

      if (!item.canView) {
        return (
          <div className="flex items-center gap-1">
            <HoverCard
              content="Arquivo indisponível para visualização"
              side="top"
              closeDelay={0.5}
              openDelay={0.5}
            >
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                disabled
                aria-label={`Visualizar ${item.fileName}`}
              >
                <Eye className={PAGE_ICON_CLASSNAME} />
              </Button>
            </HoverCard>
          </div>
        )
      }

      return (
        <div className="flex items-center gap-1">
          <HoverCard content="Visualizar" side="top" closeDelay={0.5} openDelay={0.5}>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="hover:bg-transparent dark:hover:bg-transparent"
              asChild
            >
              <Link to={href} aria-label={`Visualizar ${item.fileName}`}>
                <Eye className={PAGE_ICON_CLASSNAME} />
              </Link>
            </Button>
          </HoverCard>
        </div>
      )
    },
  },
]
