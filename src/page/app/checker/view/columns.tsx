import type { ColumnDef } from '@tanstack/react-table'
import type { ReactNode } from 'react'

import { getCheckboxColumn } from '@/components/data-table/checkbox-column'
import { DataTableColumnHeader } from '@/components/data-table/column-header'
import { createCopyRowActionColumn } from '@/components/simple-query/copy-row-action-column'
import { formatDateAndHours } from '@/utils/date-and-hours.util'
import { formatRowForClipboard } from '@/utils/format-row-for-clipboard.util'

import { TelegramStatusCell } from '../components/telegram-status-cell'
import { TELEGRAM_FOUND_LABELS } from '../constants'
import type { TelegramFoundStatus, PedidoExportRow } from '../types'
import { formatPhoneNumber } from '../utils'
import { isExportDateColumn } from './parse-pedido-export'

const VALUE_COLUMNS = ['numero', 'telefone', 'email', 'e-mail', 'valor', 'contato']
const STATUS_COLUMNS = ['telegram', 'encontrado', 'whatsapp', 'status', 'resultado']

const COLUMN_LABELS: Record<string, string> = {
  data_verificacao: 'Data verificação',
  verificado_em: 'Data verificação',
}

export type ExportColumnRoles = {
  value?: string
  status?: string
}

function findColumn(columns: string[], candidates: string[]) {
  return columns.find((column) => candidates.includes(column.toLowerCase()))
}

export function getExportColumnRoles(columns: string[]): ExportColumnRoles {
  return {
    value: findColumn(columns, VALUE_COLUMNS) ?? columns[0],
    status: findColumn(columns, STATUS_COLUMNS),
  }
}

function Centered({ children }: { children: ReactNode }) {
  return <div className="flex w-full justify-center text-center">{children}</div>
}

function getExportColumnLabel(column: string, roles: ExportColumnRoles) {
  if (column === roles.value) return 'Número'
  if (column === roles.status) return 'Telegram'
  return COLUMN_LABELS[column.toLowerCase()] ?? column
}

function parseFoundStatus(value: string): TelegramFoundStatus {
  const normalized = value.trim().toLowerCase()
  if (['sim', 'true', '1', 'yes'].includes(normalized)) return 'sim'
  if (['nao', 'não', 'false', '0', 'no'].includes(normalized)) return 'nao'
  return 'vazio'
}

function formatValueDisplay(value: string) {
  if (!value) return '—'

  const digits = value.replace(/\D/g, '')
  const national =
    digits.startsWith('55') && digits.length >= 12 ? digits.slice(2) : digits
  const ddd = national.length >= 10 ? national.slice(0, 2) : ''
  const local = ddd ? national.slice(2) : national

  if (ddd && local) {
    return `(${ddd}) ${formatPhoneNumber(local)}`
  }

  return value
}

function formatDateDisplay(value: string) {
  if (!value) return '—'
  return formatDateAndHours(value) || value
}

export function buildPedidoExportColumns(
  columns: string[],
): ColumnDef<PedidoExportRow>[] {
  const roles = getExportColumnRoles(columns)

  function formatCell(column: string, value: string) {
    if (column === roles.value) return formatValueDisplay(value)
    if (column === roles.status) return TELEGRAM_FOUND_LABELS[parseFoundStatus(value)]
    if (isExportDateColumn(column)) return formatDateDisplay(value)
    return value || '—'
  }

  return [
    getCheckboxColumn<PedidoExportRow>(),
    ...columns.map((column) => {
      const label = getExportColumnLabel(column, roles)

      return {
        accessorKey: column,
        meta: { label },
        header: ({ column: tableColumn }) => (
          <DataTableColumnHeader
            column={tableColumn}
            title={label}
            className="justify-center"
          />
        ),
        filterFn: (row, columnId, filterValue: string) => {
          const query = String(filterValue ?? '').trim().toLowerCase()
          if (!query) return true
          const raw = String(row.getValue(columnId) ?? '')

          if (column === roles.status) {
            return parseFoundStatus(raw) === query
          }

          if (column === roles.value) {
            const digits = query.replace(/\D/g, '')
            return digits
              ? raw.replace(/\D/g, '').includes(digits)
              : raw.toLowerCase().includes(query)
          }

          return raw.toLowerCase().includes(query)
        },
        cell: ({ row }) => {
          const value = String(row.getValue(column) ?? '')

          if (column === roles.status) {
            return (
              <Centered>
                <TelegramStatusCell variant="mass" status={parseFoundStatus(value)} />
              </Centered>
            )
          }

          if (column === roles.value) {
            return (
              <Centered>
                <span className="whitespace-nowrap tabular-nums">
                  {formatValueDisplay(value)}
                </span>
              </Centered>
            )
          }

          return (
            <Centered>
              <span className="whitespace-nowrap text-muted-foreground">
                {formatCell(column, value)}
              </span>
            </Centered>
          )
        },
      } satisfies ColumnDef<PedidoExportRow>
    }),
    createCopyRowActionColumn<PedidoExportRow>({
      formatRow: (row) =>
        formatRowForClipboard(
          columns.map((column) => ({
            label: getExportColumnLabel(column, roles),
            value: formatCell(column, row[column] ?? ''),
          })),
        ),
      getAriaLabel: (row) =>
        `Copiar linha de ${formatValueDisplay((roles.value && row[roles.value]) || row.id)}`,
    }),
  ]
}
