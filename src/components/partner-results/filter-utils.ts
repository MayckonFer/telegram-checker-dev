import type { Row } from '@tanstack/react-table'

import { removeCaracteres } from '@/utils/remove-caracteres.util'

export function includesStringFilterFn<TData>(
  row: Row<TData>,
  columnId: string,
  filterValue: unknown,
): boolean {
  if (!filterValue) return true

  const raw = String(row.getValue(columnId) ?? '')
  const query = String(filterValue).trim().toLowerCase()

  return raw.toLowerCase().includes(query)
}

export function exactMatchFilterFn<TData>(
  row: Row<TData>,
  columnId: string,
  filterValue: unknown,
): boolean {
  if (!filterValue) return true

  const raw = String(row.getValue(columnId) ?? '').trim()
  return raw.toLowerCase() === String(filterValue).trim().toLowerCase()
}

export function multiSelectFilterFn<TData>(
  row: Row<TData>,
  columnId: string,
  filterValue: unknown,
): boolean {
  if (!Array.isArray(filterValue) || filterValue.length === 0) return true

  const raw = String(row.getValue(columnId) ?? '').trim().toLowerCase()

  return filterValue.some((value) => raw === String(value).trim().toLowerCase())
}

export function porteFilterFn<TData>(
  row: Row<TData>,
  columnId: string,
  filterValue: unknown,
): boolean {
  if (!filterValue) return true

  const porte = String(row.getValue(columnId) ?? '').toUpperCase()
  const filter = String(filterValue)

  if (filter === 'MEI') {
    return porte.includes('MEI')
  }

  if (filter === 'ME') {
    return porte === 'ME' || (porte.includes(' ME') && !porte.includes('MEI'))
  }

  if (filter === 'EPP') {
    return porte.includes('EPP')
  }

  if (filter === 'Outras') {
    const isMei = porte.includes('MEI')
    const isMe = porte === 'ME'
    const isEpp = porte.includes('EPP')

    return !isMei && !isMe && !isEpp
  }

  return true
}

export function cnaePrefixFilterFn<TData>(
  row: Row<TData>,
  columnId: string,
  filterValue: unknown,
): boolean {
  if (!filterValue) return true

  const cnae = removeCaracteres(String(row.getValue(columnId) ?? ''))
  const prefix = removeCaracteres(String(filterValue))

  return cnae.startsWith(prefix)
}

export type PartnerResultsFiltersDraft = {
  uf: string[]
  cidade: string[]
  faixaEtaria: string[]
  qualificacao: string[]
  porte: string[]
  cnae: string
  situacaoCadastral: string[]
}

export const EMPTY_PARTNER_RESULTS_FILTERS: PartnerResultsFiltersDraft = {
  uf: [],
  cidade: [],
  faixaEtaria: [],
  qualificacao: [],
  porte: [],
  cnae: '',
  situacaoCadastral: [],
}

const PARTNER_FILTER_COLUMNS = [
  'uf',
  'cidade',
  'faixaEtaria',
  'qualificacao',
  'porte',
  'cnae',
  'situacaoCadastral',
] as const

function hasFilterValue(value: unknown) {
  if (Array.isArray(value)) {
    return value.length > 0
  }

  if (typeof value === 'string') {
    return value.trim().length > 0
  }

  return Boolean(value)
}

export function setPartnerColumnFilterValue(
  table: {
    getColumn: (id: string) => { setFilterValue: (value: unknown) => void } | undefined
  },
  columnId: (typeof PARTNER_FILTER_COLUMNS)[number],
  values: string[] | string,
) {
  if (columnId === 'cnae') {
    const cnae = typeof values === 'string' ? values : ''
    table.getColumn(columnId)?.setFilterValue(cnae || undefined)
    return
  }

  const selectedValues = Array.isArray(values) ? values : []
  table.getColumn(columnId)?.setFilterValue(selectedValues.length > 0 ? selectedValues : undefined)
}

export function clearPartnerColumnFilters(table: {
  getColumn: (id: string) => { setFilterValue: (value: unknown) => void } | undefined
}) {
  PARTNER_FILTER_COLUMNS.forEach((columnId) => {
    table.getColumn(columnId)?.setFilterValue(undefined)
  })
}

export function hasPartnerResultsFiltersApplied(
  table: {
    getColumn: (id: string) => { getFilterValue: () => unknown } | undefined
  },
) {
  return PARTNER_FILTER_COLUMNS.some((key) => {
    const value = table.getColumn(key)?.getFilterValue()
    return hasFilterValue(value)
  })
}
