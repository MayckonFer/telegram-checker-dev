import type { ColumnDef } from '@tanstack/react-table'

import { getCheckboxColumn } from '@/components/data-table/checkbox-column'
import { DataTableColumnHeader } from '@/components/data-table/column-header'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/context/auth-provider'
import { canManageTargetUser } from '@/enums/user-role.enum'
import { formatDateAndHours } from '@/utils/date-and-hours.util'
import { moneyFormat } from '@/utils/money.util'

import { AdjustCreditDialog } from './components/adjust-credit-dialog'
import { EditUserDialog } from './components/edit-user-dialog'
import type { UserFormValues } from './components/user-form'
import { USER_ROLE_LABELS, type User } from './types'

type UsersColumnsOptions = {
  onEdit: (userId: string, values: UserFormValues) => Promise<void>
  onAdjustCredito: (userId: string, valor: number, observacao?: string) => Promise<void>
  isAdjustingCredito?: boolean
}

function UserActionsCell({
  user,
  onEdit,
  onAdjustCredito,
  isAdjustingCredito,
}: {
  user: User
  onEdit: (userId: string, values: UserFormValues) => Promise<void>
  onAdjustCredito: (userId: string, valor: number, observacao?: string) => Promise<void>
  isAdjustingCredito?: boolean
}) {
  const { user: currentUser } = useAuth()
  const canManage = canManageTargetUser(currentUser?.role, user.role)

  return (
    <div className="flex h-8 min-h-8 items-center justify-end gap-1">
      {canManage ? (
        <>
          <AdjustCreditDialog
            user={user}
            isAdjusting={isAdjustingCredito}
            onAdjust={onAdjustCredito}
          />
          <EditUserDialog user={user} onEdit={onEdit} />
        </>
      ) : null}
    </div>
  )
}

export function getUsersColumns({
  onEdit,
  onAdjustCredito,
  isAdjustingCredito = false,
}: UsersColumnsOptions): ColumnDef<User>[] {
  return [
    getCheckboxColumn<User>(),
    {
      accessorKey: 'name',
      meta: { label: 'Nome' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Nome" />,
      filterFn: 'includesString',
      cell: ({ row }) => row.getValue<string>('name'),
    },
    {
      accessorKey: 'email',
      meta: { label: 'E-mail' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="E-mail" />,
      filterFn: 'includesString',
    },
    {
      accessorKey: 'role',
      meta: { label: 'Nível' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Nível" />,
      cell: ({ row }) => USER_ROLE_LABELS[row.original.role],
      filterFn: (row, columnId, filterValue) => {
        if (!filterValue) return true
        return row.getValue(columnId) === filterValue
      },
    },
    {
      accessorKey: 'credito',
      meta: { label: 'Crédito' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Crédito" />,
      cell: ({ row }) => (
        <span className="whitespace-nowrap tabular-nums">
          {moneyFormat(row.original.credito)}
        </span>
      ),
    },
    {
      accessorKey: 'ativo',
      meta: { label: 'Status' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) =>
        row.original.ativo ? (
          <Badge variant="secondary">Ativo</Badge>
        ) : (
          <Badge variant="outline">Inativo</Badge>
        ),
      filterFn: (row, columnId, filterValue) => {
        if (filterValue === undefined || filterValue === '') return true
        return row.getValue(columnId) === filterValue
      },
    },
    {
      accessorKey: 'created_at',
      meta: { label: 'Criado em' },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Criado em" />,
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
        <UserActionsCell
          user={row.original}
          onEdit={onEdit}
          onAdjustCredito={onAdjustCredito}
          isAdjustingCredito={isAdjustingCredito}
        />
      ),
    },
  ]
}
