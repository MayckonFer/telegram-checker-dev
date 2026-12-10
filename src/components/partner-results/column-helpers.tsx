import type { ColumnDef } from '@tanstack/react-table'

import { TruncatedHoverCell } from '@/components/simple-query/truncated-hover-cell'
import { DataTableColumnHeader } from '@/components/data-table/column-header'
import { formatCnpj, formatCpf } from '@/utils/format-document.util'
import { moneyFormat } from '@/utils/money.util'
import { removeCaracteres } from '@/utils/remove-caracteres.util'

import { cnaePrefixFilterFn, multiSelectFilterFn } from './filter-utils'

type PartnerRow = {
  capitalSocial: number | null
  cep: string
  numero: string
  cnae: string
  descricaoCnae: string
  naturezaJuridica: string
}

export function createCapitalSocialColumn<TData extends PartnerRow>(): ColumnDef<TData> {
  return {
    accessorKey: 'capitalSocial',
    meta: { label: 'Capital Social' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Capital Social" />,
    cell: ({ row }) => {
      const value = row.original.capitalSocial

      return value != null ? moneyFormat(value) : '—'
    },
  }
}

export function createOptanteMeiColumn<
  TData extends { optanteMei: boolean | null },
>(): ColumnDef<TData> {
  return {
    accessorKey: 'optanteMei',
    meta: { label: 'MEI' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="MEI" />,
    cell: ({ row }) => {
      const value = row.original.optanteMei

      if (value === null || value === undefined) return '—'

      return value ? 'Sim' : 'Não'
    },
  }
}

export function createFaturamentoColumn<
  TData extends { faturamento: string | null },
>(): ColumnDef<TData> {
  return {
    accessorKey: 'faturamento',
    meta: { label: 'Faturamento' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Faturamento" />,
    cell: ({ row }) => {
      const value = row.getValue<string | null>('faturamento')

      return value?.trim() ? value : '—'
    },
  }
}

export function createCepColumn<TData extends PartnerRow>(): ColumnDef<TData> {
  return {
    accessorKey: 'cep',
    meta: { label: 'CEP' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="CEP" />,
    cell: ({ row }) => row.getValue<string>('cep') || '—',
  }
}

export function createNumeroColumn<TData extends PartnerRow>(): ColumnDef<TData> {
  return {
    accessorKey: 'numero',
    meta: { label: 'Nº' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Nº" />,
    cell: ({ row }) => row.getValue<string>('numero') || '—',
  }
}

export function createCnaeColumn<TData extends PartnerRow>(): ColumnDef<TData> {
  return {
    accessorKey: 'cnae',
    meta: { label: 'CNAE' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="CNAE" />,
    filterFn: cnaePrefixFilterFn,
    cell: ({ row }) => <span className="font-mono">{row.getValue<string>('cnae') || '—'}</span>,
  }
}

export function createDescricaoCnaeColumn<TData extends PartnerRow>(): ColumnDef<TData> {
  return {
    accessorKey: 'descricaoCnae',
    meta: { label: 'Descrição CNAE' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Descrição CNAE" />,
    cell: ({ row }) => <TruncatedHoverCell value={row.getValue<string>('descricaoCnae')} />,
  }
}

export function createNaturezaJuridicaColumn<TData extends PartnerRow>(): ColumnDef<TData> {
  return {
    accessorKey: 'naturezaJuridica',
    meta: { label: 'Natureza Jurídica' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Natureza Jurídica" />,
    filterFn: multiSelectFilterFn,
    cell: ({ row }) => <TruncatedHoverCell value={row.getValue<string>('naturezaJuridica')} />,
  }
}

export function createCnpjColumn<TData extends { cnpj: string }>(): ColumnDef<TData> {
  return {
    accessorKey: 'cnpj',
    meta: { label: 'CNPJ' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="CNPJ" />,
    filterFn: (row, columnId, filterValue) => {
      if (!filterValue) return true

      const raw = String(row.getValue(columnId))
      const query = removeCaracteres(String(filterValue))

      return (
        removeCaracteres(raw).includes(query) ||
        raw.toLowerCase().includes(String(filterValue).toLowerCase())
      )
    },
    cell: ({ row }) => (
      <span className="font-mono">{formatCnpj(row.original.cnpj)}</span>
    ),
  }
}

export function createCpfColumn<TData extends { cpf: string }>(): ColumnDef<TData> {
  return {
    accessorKey: 'cpf',
    meta: { label: 'CPF' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="CPF" />,
    cell: ({ row }) => <span className="font-mono">{formatCpf(row.original.cpf)}</span>,
  }
}

/** Coluna "Idade" exibindo a faixa etária do sócio. */
export function createFaixaEtariaColumn<TData extends { faixaEtaria?: string }>(): ColumnDef<TData> {
  return {
    accessorKey: 'faixaEtaria',
    meta: { label: 'Idade' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Idade" />,
    filterFn: multiSelectFilterFn,
    cell: ({ row }) => row.original.faixaEtaria || '—',
  }
}
