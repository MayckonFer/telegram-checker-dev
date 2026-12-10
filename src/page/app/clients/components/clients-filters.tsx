import { useState } from 'react'
import { Filter, X } from 'lucide-react'

import { useDataTable } from '@/components/data-table/use-data-table'
import { DatePickerWithRange, type DatePickerRangeValue } from '@/components/date-picker-range'
import { HoverCard } from '@/components/hover-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { MockClient } from '@/mocks/clients'

type ClientsFiltersDraft = {
  name: string
  createdAt: DatePickerRangeValue
}

const EMPTY_FILTERS: ClientsFiltersDraft = {
  name: '',
  createdAt: undefined,
}

function hasAppliedClientsFilters(table: ReturnType<typeof useDataTable<MockClient>>['table']) {
  const name = table.getColumn('name')?.getFilterValue()
  const createdAt = table.getColumn('created_at')?.getFilterValue() as DatePickerRangeValue

  return Boolean((typeof name === 'string' && name.trim()) || createdAt?.from)
}

export function ClientsFilters() {
  const { table } = useDataTable<MockClient>()
  const [draft, setDraft] = useState<ClientsFiltersDraft>(EMPTY_FILTERS)

  const nameColumn = table.getColumn('name')
  const createdAtColumn = table.getColumn('created_at')
  const filtersApplied = hasAppliedClientsFilters(table)

  function handleApplyFilters() {
    nameColumn?.setFilterValue(draft.name.trim() || undefined)
    createdAtColumn?.setFilterValue(draft.createdAt?.from ? draft.createdAt : undefined)
    table.setPageIndex(0)
  }

  function handleClearFilters() {
    setDraft(EMPTY_FILTERS)
    nameColumn?.setFilterValue(undefined)
    createdAtColumn?.setFilterValue(undefined)
    table.setPageIndex(0)
  }

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="clients-filter-name">Nome</Label>
        <Input
          id="clients-filter-name"
          placeholder="Filtrar por nome..."
          value={draft.name}
          onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
          className="h-9 w-45 lg:w-55"
        />
      </div>

      <DatePickerWithRange
        id="clients-filter-date"
        label="Data"
        placeholder="Filtrar por data"
        defaultDateDirection="past"
        value={draft.createdAt}
        onChange={(range) => setDraft((prev) => ({ ...prev, createdAt: range }))}
        className="w-auto"
      />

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
