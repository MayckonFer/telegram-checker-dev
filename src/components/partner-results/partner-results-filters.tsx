import { useMemo, useState } from 'react'
import { Filter, X } from 'lucide-react'

import { useDataTable } from '@/components/data-table/use-data-table'
import { HoverCard } from '@/components/hover-card'
import { MultiSelect } from '@/components/multi-select'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { CnaeTreeSelect } from './cnae-tree-select'
import { extractPartnerFilterOptions } from './extract-partner-filter-options'
import {
  clearPartnerColumnFilters,
  EMPTY_PARTNER_RESULTS_FILTERS,
  hasPartnerResultsFiltersApplied,
  setPartnerColumnFilterValue,
  type PartnerResultsFiltersDraft,
} from './filter-utils'

function getFilterTriggerClassName(options: string[], selectedValues: string[]): string {
  const longestOption = options.reduce(
    (longest, option) => (option.length > longest.length ? option : longest),
    selectedValues.length === 1 ? selectedValues[0] : 'Todos',
  )

  if (selectedValues.length > 1) {
    return 'h-8 max-w-max min-w-32'
  }

  if (longestOption.length <= 3) {
    return 'h-8 max-w-max min-w-16'
  }

  if (longestOption.length <= 12) {
    return 'h-8 max-w-max min-w-28'
  }

  if (longestOption.length <= 24) {
    return 'h-8 max-w-max min-w-36'
  }

  return 'h-8 max-w-55'
}

type PartnerFilterMultiSelectProps = {
  id: string
  label: string
  options: string[]
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
}

function PartnerFilterMultiSelect({
  id,
  label,
  options,
  value,
  onChange,
  placeholder = 'Todos',
}: PartnerFilterMultiSelectProps) {
  return (
    <MultiSelect
      id={id}
      label={label}
      options={options}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      searchPlaceholder={`Pesquisar ${label.toLowerCase()}...`}
      triggerClassName={cn(getFilterTriggerClassName(options, value))}
    />
  )
}

export function PartnerResultsFilters() {
  const { table } = useDataTable()
  const [draft, setDraft] = useState<PartnerResultsFiltersDraft>(EMPTY_PARTNER_RESULTS_FILTERS)

  const data = table.options.data as Array<Record<string, unknown>>

  const filterOptions = useMemo(() => extractPartnerFilterOptions(data), [data])

  const filtersApplied = hasPartnerResultsFiltersApplied(table)

  function handleApplyFilters() {
    setPartnerColumnFilterValue(table, 'uf', draft.uf)
    setPartnerColumnFilterValue(table, 'cidade', draft.cidade)
    setPartnerColumnFilterValue(table, 'faixaEtaria', draft.faixaEtaria)
    setPartnerColumnFilterValue(table, 'qualificacao', draft.qualificacao)
    setPartnerColumnFilterValue(table, 'porte', draft.porte)
    setPartnerColumnFilterValue(table, 'cnae', draft.cnae)
    setPartnerColumnFilterValue(table, 'situacaoCadastral', draft.situacaoCadastral)
    table.setPageIndex(0)
  }

  function handleClearFilters() {
    setDraft(EMPTY_PARTNER_RESULTS_FILTERS)
    clearPartnerColumnFilters(table)
    table.setPageIndex(0)
  }

  return (
    <div className="flex flex-wrap items-end gap-2">
      <PartnerFilterMultiSelect
        id="partner-filter-uf"
        label="UF"
        options={filterOptions.uf}
        value={draft.uf}
        onChange={(uf) => setDraft((prev) => ({ ...prev, uf }))}
      />

      <PartnerFilterMultiSelect
        id="partner-filter-cidade"
        label="Cidade"
        options={filterOptions.cidade}
        value={draft.cidade}
        onChange={(cidade) => setDraft((prev) => ({ ...prev, cidade }))}
      />

      <PartnerFilterMultiSelect
        id="partner-filter-faixa"
        label="Faixa etária"
        options={filterOptions.faixaEtaria}
        value={draft.faixaEtaria}
        onChange={(faixaEtaria) => setDraft((prev) => ({ ...prev, faixaEtaria }))}
        placeholder="Todas"
      />

      <PartnerFilterMultiSelect
        id="partner-filter-qualificacao"
        label="Qualificação"
        options={filterOptions.qualificacao}
        value={draft.qualificacao}
        onChange={(qualificacao) => setDraft((prev) => ({ ...prev, qualificacao }))}
      />

      <PartnerFilterMultiSelect
        id="partner-filter-porte"
        label="Porte"
        options={filterOptions.porte}
        value={draft.porte}
        onChange={(porte) => setDraft((prev) => ({ ...prev, porte }))}
      />

      <CnaeTreeSelect
        id="partner-filter-cnae"
        tree={filterOptions.cnaeTree}
        value={draft.cnae}
        onChange={(cnae) => setDraft((prev) => ({ ...prev, cnae }))}
        className="max-w-max"
      />

      <PartnerFilterMultiSelect
        id="partner-filter-situacao"
        label="Situação Cadastral"
        options={filterOptions.situacaoCadastral}
        value={draft.situacaoCadastral}
        onChange={(situacaoCadastral) => setDraft((prev) => ({ ...prev, situacaoCadastral }))}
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
