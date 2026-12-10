import { endOfDay, startOfDay } from 'date-fns'
import type { ColumnDef } from '@tanstack/react-table'
import type { DateRange } from 'react-day-picker'
import { toast } from 'sonner'

import { getCheckboxColumn } from '@/components/data-table/checkbox-column'
import { DataTableColumnHeader } from '@/components/data-table/column-header'
import { ModalRemove } from '@/components/modal-remove'
import { Badge } from '@/components/ui/badge'
import type { MockClient } from '@/mocks/clients'
import { formatDateAndHours } from '@/utils/date-and-hours.util'
import { moneyFormat } from '@/utils/money.util'

function getActiveBonusesTotal(bonuses: MockClient['active_bonuses']) {
  return bonuses.reduce((total, bonus) => total + Number(bonus.remaining_amount || 0), 0)
}

export function getClientsColumns(): ColumnDef<MockClient>[] {
  return [
    getCheckboxColumn<MockClient>(),
    {
      accessorKey: 'name',
      meta: { label: 'Nome' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Nome" />,
      filterFn: 'includesString',
      cell: ({ row }) => row.getValue<string>('name'),
    },
    {
      accessorKey: 'credits',
      meta: { label: 'Créditos' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Créditos" />,
      cell: ({ row }) => (
        <span className="tabular-nums">
          {moneyFormat(Number(row.getValue<string>('credits')))}
        </span>
      ),
    },
    {
      accessorKey: 'active_bonuses',
      meta: { label: 'Bônus ativos' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Bônus ativos" />,
      cell: ({ row }) => {
        const bonuses = row.original.active_bonuses ?? []
        const total = getActiveBonusesTotal(bonuses)

        if (!bonuses.length) {
          return '—'
        }

        return (
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{bonuses.length}</Badge>
            <span className="tabular-nums">{moneyFormat(total)}</span>
          </div>
        )
      },
    },
    {
      accessorKey: 'created_at',
      meta: { label: 'Criado em' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Criado em" />,
      filterFn: (row, columnId, filterValue: DateRange | undefined) => {
        if (!filterValue?.from) return true

        const date = new Date(row.getValue<string>(columnId))
        const from = startOfDay(filterValue.from)
        const to = endOfDay(filterValue.to ?? filterValue.from)

        return date >= from && date <= to
      },
      cell: ({ row }) => (
        <span className="whitespace-nowrap">
          {formatDateAndHours(row.getValue<string>('created_at'))}
        </span>
      ),
    },
    {
      accessorKey: 'updated_at',
      meta: { label: 'Atualizado em' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Atualizado em" />,
      cell: ({ row }) => (
        <span className="whitespace-nowrap">
          {formatDateAndHours(row.getValue<string>('updated_at'))}
        </span>
      ),
    },
    {
      id: 'actions',
      meta: { variant: 'actions', label: 'Ações' },
      enableHiding: false,
      header: () => <span className="sr-only">Ações</span>,
      cell: ({ row }) => (
        <div className="flex h-8 min-h-8 items-center justify-end gap-1">
          <ModalRemove
            id={row.original.id}
            title={row.original.name}
            className="size-8"
            onConfirm={async () => {
              toast.success(`Cliente "${row.original.name}" removido (mock).`)
            }}
          />
        </div>
      ),
    },
  ]
}
