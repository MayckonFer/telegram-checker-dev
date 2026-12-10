import { useState } from 'react'
import { Filter, X } from 'lucide-react'

import { useDataTable } from '@/components/data-table/use-data-table'
import { DatePickerWithRange, type DatePickerRangeValue } from '@/components/date-picker-range'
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

import { VARIANTE_LABELS } from '../constants'
import type { CheckerFile, CheckerFileStatus } from '../types'

const STATUS_OPTIONS: { value: CheckerFileStatus; label: string }[] = [
  { value: 'pendente', label: 'Pendente' },
  { value: 'processando', label: 'Processando' },
  { value: 'finalizado', label: 'Finalizado' },
  { value: 'erro', label: 'Erro' },
  { value: 'cancelado', label: 'Cancelado' },
]

/** Labels únicos — whatsapp_* e telegram_* compartilham "Simples"/"Avançado". */
const VARIANTE_OPTIONS = Array.from(
  new Map(
    Object.entries(VARIANTE_LABELS).map(([raw, label]) => [
      label,
      { value: label, label, raw },
    ]),
  ).values(),
)

type CheckerFiltersDraft = {
  fileName: string
  createdAt: DatePickerRangeValue
  status: CheckerFileStatus | ''
  varianteLabel: string
}

const EMPTY_FILTERS: CheckerFiltersDraft = {
  fileName: '',
  createdAt: undefined,
  status: '',
  varianteLabel: '',
}

function hasAppliedFilters(table: ReturnType<typeof useDataTable<CheckerFile>>['table']) {
  const fileName = table.getColumn('fileName')?.getFilterValue()
  const createdAt = table.getColumn('createdAt')?.getFilterValue() as DatePickerRangeValue
  const status = table.getColumn('status')?.getFilterValue()
  const varianteLabel = table.getColumn('varianteLabel')?.getFilterValue()

  return Boolean(
    (typeof fileName === 'string' && fileName.trim()) ||
      createdAt?.from ||
      status ||
      varianteLabel,
  )
}

export function CheckerFilters() {
  const { table } = useDataTable<CheckerFile>()
  const [draft, setDraft] = useState<CheckerFiltersDraft>(EMPTY_FILTERS)

  const fileNameColumn = table.getColumn('fileName')
  const createdAtColumn = table.getColumn('createdAt')
  const statusColumn = table.getColumn('status')
  const varianteColumn = table.getColumn('varianteLabel')
  const filtersApplied = hasAppliedFilters(table)

  function handleApplyFilters() {
    fileNameColumn?.setFilterValue(draft.fileName.trim() || undefined)
    createdAtColumn?.setFilterValue(draft.createdAt?.from ? draft.createdAt : undefined)
    statusColumn?.setFilterValue(draft.status || undefined)
    varianteColumn?.setFilterValue(draft.varianteLabel || undefined)
    table.setPageIndex(0)
  }

  function handleClearFilters() {
    setDraft(EMPTY_FILTERS)
    fileNameColumn?.setFilterValue(undefined)
    createdAtColumn?.setFilterValue(undefined)
    statusColumn?.setFilterValue(undefined)
    varianteColumn?.setFilterValue(undefined)
    table.setPageIndex(0)
  }

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="checker-filter-pedido">Pedido</Label>
        <Input
          id="checker-filter-pedido"
          placeholder="Filtrar por pedido..."
          value={draft.fileName}
          onChange={(event) => setDraft((prev) => ({ ...prev, fileName: event.target.value }))}
          className="h-9 w-45 lg:w-55"
        />
      </div>

      <DatePickerWithRange
        id="checker-filter-date"
        label="Data"
        placeholder="Filtrar por data"
        defaultDateDirection="past"
        value={draft.createdAt}
        onChange={(range) => setDraft((prev) => ({ ...prev, createdAt: range }))}
        className="w-auto"
      />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="checker-filter-variante">Variante</Label>
        <Select
          value={draft.varianteLabel || 'all'}
          onValueChange={(value) =>
            setDraft((prev) => ({
              ...prev,
              varianteLabel: value === 'all' ? '' : value,
            }))
          }
        >
          <SelectTrigger id="checker-filter-variante">
            <SelectValue placeholder="Todas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            {VARIANTE_OPTIONS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="checker-filter-status">Status</Label>
        <Select
          value={draft.status || 'all'}
          onValueChange={(value) =>
            setDraft((prev) => ({
              ...prev,
              status: value === 'all' ? '' : (value as CheckerFileStatus),
            }))
          }
        >
          <SelectTrigger id="checker-filter-status">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {STATUS_OPTIONS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
