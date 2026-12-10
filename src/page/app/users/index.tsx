import { useMemo } from 'react'
import { Users as UsersIcon } from 'lucide-react'
import { Navigate } from 'react-router-dom'

import {
  DataTable,
  DataTablePagination,
  DataTableProvider,
  DataTableToolbar,
} from '@/components/data-table'
import { PageBreadcrumb } from '@/components/page-breadcrumb'

import { getUsersColumns } from './columns'
import { CreateUserDialog } from './components/create-user-dialog'
import { UsersFilters } from './components/users-filters'
import { useUsersController } from './controller'

export function Users() {
  const {
    users,
    isAdmin,
    isLoadingUsers,
    isErrorUsers,
    createUser,
    isCreatingUser,
    updateUser,
    adjustCredito,
    isAdjustingCredito,
  } = useUsersController()

  const columns = useMemo(
    () =>
      getUsersColumns({
        onEdit: updateUser,
        onAdjustCredito: adjustCredito,
        isAdjustingCredito,
      }),
    [adjustCredito, isAdjustingCredito, updateUser],
  )

  if (!isAdmin) {
    return <Navigate to="/checker" replace />
  }

  return (
    <div className="container mx-auto space-y-6 p-6">
      <PageBreadcrumb items={[{ label: 'Usuários', icon: UsersIcon }]} />

      <DataTableProvider
        columns={columns}
        data={users}
        options={{
          pagination: { pageSize: 20 },
          sorting: true,
          filtering: true,
          columnVisibility: true,
          rowSelection: true,
        }}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <UsersFilters />

            <div className="flex shrink-0 items-center gap-2">
              <CreateUserDialog isCreatingUser={isCreatingUser} onCreate={createUser} />
              <DataTableToolbar showSearch={false} />
            </div>
          </div>
          <DataTable
            isLoading={isLoadingUsers}
            emptyMessage={
              isErrorUsers
                ? 'Não foi possível carregar os usuários.'
                : 'Nenhum usuário encontrado.'
            }
          />
          <DataTablePagination />
        </div>
      </DataTableProvider>
    </div>
  )
}
