import { useState } from 'react'
import { Filter, X } from 'lucide-react'

import { useDataTable } from '@/components/data-table/use-data-table'
import { HoverCard } from '@/components/hover-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import type { ApiHistoryRecord } from '../types'

type ApiHistoryFiltersDraft = {
  endpoint: string
  origin: string
}

const EMPTY_FILTERS: ApiHistoryFiltersDraft = {
  endpoint: '',
  origin: '',
}

function hasAppliedFilters(table: ReturnType<typeof useDataTable<ApiHistoryRecord>>['table']) {
  const endpoint = table.getColumn('endpoint')?.getFilterValue()
  const origin = table.getColumn('origin')?.getFilterValue()

  return Boolean(
    (typeof endpoint === 'string' && endpoint.trim()) ||
      (typeof origin === 'string' && origin.trim()),
  )
}

export function ApiHistoryFilters() {
  const { table } = useDataTable<ApiHistoryRecord>()
  const [draft, setDraft] = useState<ApiHistoryFiltersDraft>(EMPTY_FILTERS)

  const endpointColumn = table.getColumn('endpoint')
  const originColumn = table.getColumn('origin')
  const filtersApplied = hasAppliedFilters(table)

  function handleApplyFilters() {
    endpointColumn?.setFilterValue(draft.endpoint.trim() || undefined)
    originColumn?.setFilterValue(draft.origin.trim() || undefined)
    table.setPageIndex(0)
  }

  function handleClearFilters() {
    setDraft(EMPTY_FILTERS)
    endpointColumn?.setFilterValue(undefined)
    originColumn?.setFilterValue(undefined)
    table.setPageIndex(0)
  }

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="api-history-filter-endpoint">Endpoint</Label>
        <Input
          id="api-history-filter-endpoint"
          placeholder="Filtrar por endpoint..."
          value={draft.endpoint}
          onChange={(event) => setDraft((prev) => ({ ...prev, endpoint: event.target.value }))}
          className="h-8 w-45 lg:w-55"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="api-history-filter-origin">Origem</Label>
        <Input
          id="api-history-filter-origin"
          placeholder="Filtrar por origem..."
          value={draft.origin}
          onChange={(event) => setDraft((prev) => ({ ...prev, origin: event.target.value }))}
          className="h-8 w-45 lg:w-55"
        />
      </div>

      <div className="flex items-center gap-2">
        <HoverCard content="Aplicar filtros" side="top" closeDelay={0.5} openDelay={0.5}>
          <Button
            type="button"
            size="icon-sm"
            aria-label="Aplicar filtros"
            onClick={handleApplyFilters}
          >
            <Filter className="size-4" />
          </Button>
        </HoverCard>

        {filtersApplied ? (
          <HoverCard content="Limpar filtros" side="top" closeDelay={0.5} openDelay={0.5}>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="Limpar filtros"
              onClick={handleClearFilters}
            >
              <X className="size-4" />
            </Button>
          </HoverCard>
        ) : null}
      </div>
    </div>
  )
}
