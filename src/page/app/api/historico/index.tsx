import {
  DataTable,
  DataTablePagination,
  DataTableProvider,
  DataTableToolbar,
} from '@/components/data-table'

import { ApiBreadcrumb } from '../components/api-breadcrumb'
import { apiHistoryColumns } from './columns'
import { ApiHistoryFilters } from './components/api-history-filters'
import { apiHistoryMock } from './mock-data'

export function ApiHistorico() {
  return (
    <div className="container mx-auto space-y-6 p-6">
      <ApiBreadcrumb page="Histórico" />

      <DataTableProvider
        columns={apiHistoryColumns}
        data={apiHistoryMock}
        options={{
          pagination: { pageSize: 20 },
          sorting: true,
          filtering: true,
          columnVisibility: true,
          rowSelection: true,
        }}
      >
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <ApiHistoryFilters />
            <DataTableToolbar showSearch={false} />
          </div>

          <DataTable emptyMessage="Nenhuma requisição encontrada." />
          <DataTablePagination />
        </div>
      </DataTableProvider>
    </div>
  )
}
