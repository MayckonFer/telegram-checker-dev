import { useState } from 'react'
import { Filter, X } from 'lucide-react'

import { useDataTable } from '@/components/data-table/use-data-table'
import { HoverCard } from '@/components/hover-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { TELEGRAM_FOUND_LABELS } from '../../constants'
import type { TelegramFoundStatus, PedidoExportRow } from '../../types'
import { getExportColumnRoles } from '../columns'

type ResultsFiltersDraft = {
  value: string
  status: TelegramFoundStatus | ''
}

const EMPTY_FILTERS: ResultsFiltersDraft = {
  value: '',
  status: '',
}

type CheckerResultsFiltersProps = {
  columns: string[]
}

export function CheckerResultsFilters({ columns }: CheckerResultsFiltersProps) {
  const { table } = useDataTable<PedidoExportRow>()
  const [draft, setDraft] = useState<ResultsFiltersDraft>(EMPTY_FILTERS)
  const roles = getExportColumnRoles(columns)
  const valueColumn = roles.value ? table.getColumn(roles.value) : undefined
  const statusColumn = roles.status ? table.getColumn(roles.status) : undefined
  const filtersApplied = Boolean(valueColumn?.getFilterValue() || statusColumn?.getFilterValue())

  function handleApplyFilters() {
    valueColumn?.setFilterValue(draft.value.trim() || undefined)
    statusColumn?.setFilterValue(draft.status || undefined)
    table.setPageIndex(0)
  }

  function handleClearFilters() {
    setDraft(EMPTY_FILTERS)
    valueColumn?.setFilterValue(undefined)
    statusColumn?.setFilterValue(undefined)
    table.setPageIndex(0)
  }

  if (!valueColumn && !statusColumn) return null

  return (
    <div className="flex flex-wrap items-end gap-3">
      {valueColumn ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="checker-results-filter-value">Número</Label>
          <Input
            id="checker-results-filter-value"
            placeholder="Filtrar por número..."
            value={draft.value}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, value: event.target.value }))
            }
            className="h-9 w-52"
          />
        </div>
      ) : null}

      {statusColumn ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="checker-results-filter-status">Telegram</Label>
          <Select
            value={draft.status || 'all'}
            onValueChange={(value) =>
              setDraft((prev) => ({
                ...prev,
                status: value === 'all' ? '' : (value as TelegramFoundStatus),
              }))
            }
          >
            <SelectTrigger id="checker-results-filter-status" className="w-40">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {(
                Object.entries(TELEGRAM_FOUND_LABELS) as [TelegramFoundStatus, string][]
              ).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}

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
