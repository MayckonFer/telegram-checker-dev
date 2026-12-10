import { useMemo } from 'react'
import { Building2, History, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import {
  DataTable,
  DataTablePagination,
  DataTableProvider,
  DataTableToolbar,
} from '@/components/data-table'
import { PageBreadcrumb } from '@/components/page-breadcrumb'
import { Button } from '@/components/ui/button'
import { MOCK_CLIENTS } from '@/mocks/clients'

import { getClientsColumns } from './columns'
import { ClientsFilters } from './components/clients-filters'

export function Clients() {
  const columns = useMemo(() => getClientsColumns(), [])

  return (
    <div className="container mx-auto space-y-6 p-6">
      <PageBreadcrumb items={[{ label: 'Clientes', icon: Building2 }]} />

      <DataTableProvider
        columns={columns}
        data={MOCK_CLIENTS}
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
            <ClientsFilters />

            <div className="flex shrink-0 items-center gap-2">
              <Button size="sm" variant="outline" asChild>
                <Link to="/clients/historic-clients">
                  <History className="size-4" />
                  Histórico de créditos
                </Link>
              </Button>
              <Button
                size="sm"
                type="button"
                onClick={() => toast.message('Criação de cliente em breve (mock).')}
              >
                <Plus className="size-4" />
                Novo cliente
              </Button>
              <DataTableToolbar showSearch={false} />
            </div>
          </div>

          <DataTable emptyMessage="Nenhum cliente encontrado." />
          <DataTablePagination />
        </div>
      </DataTableProvider>
    </div>
  )
}
