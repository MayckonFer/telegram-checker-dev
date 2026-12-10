import type { ReactNode } from 'react'
import type { ColumnDef } from '@tanstack/react-table'

import { DataTableColumnHeader } from '@/components/data-table/column-header'
import { createCopyRowActionColumn } from '@/components/simple-query/copy-row-action-column'
import { TruncatedHoverCell } from '@/components/simple-query/truncated-hover-cell'
import { formatDateAndHours } from '@/utils/date-and-hours.util'
import { formatRowForClipboard } from '@/utils/format-row-for-clipboard.util'

import { AvatarPreviewCell } from '../components/avatar-preview-cell'
import { SignalStatusCell } from '../components/signal-status-cell'
import { TelegramStatusCell } from '../components/telegram-status-cell'
import {
  SIGNAL_LOOKUP_LABELS,
  TELEGRAM_LOOKUP_LABELS,
} from '../constants'
import type { SimpleQueryResult } from '../types'
import { formatPhoneNumber } from '../utils'

function Centered({ children }: { children: ReactNode }) {
  return <div className="flex w-full justify-center text-center">{children}</div>
}

function fullName(row: SimpleQueryResult) {
  return [row.firstName, row.lastName].filter(Boolean).join(' ').trim()
}

function formatPhoneLabel(row: SimpleQueryResult) {
  if (row.ddd && row.numero) {
    return `(${row.ddd}) ${formatPhoneNumber(row.numero)}`
  }
  return row.phone || '—'
}

function formatSimpleQueryRow(row: SimpleQueryResult): string {
  return formatRowForClipboard([
    { label: 'Número', value: formatPhoneLabel(row) },
    { label: 'Telegram', value: TELEGRAM_LOOKUP_LABELS[row.telegramStatus] },
    { label: 'Signal', value: SIGNAL_LOOKUP_LABELS[row.signalStatus] },
    { label: 'Nome', value: fullName(row) || '—' },
    { label: 'Username', value: row.username ? `@${row.username}` : '—' },
    { label: 'Bio', value: row.bio || '—' },
    { label: 'Avatar', value: row.avatarUrl ?? '—' },
    {
      label: 'Consulta',
      value: row.consultadoEm ? formatDateAndHours(row.consultadoEm) : '—',
    },
  ])
}

const simpleQueryDataColumns: ColumnDef<SimpleQueryResult>[] = [
  {
    accessorKey: 'numero',
    meta: { label: 'Número' },
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Número" className="justify-center" />
    ),
    cell: ({ row }) => (
      <Centered>
        <span className="whitespace-nowrap tabular-nums">{formatPhoneLabel(row.original)}</span>
      </Centered>
    ),
  },
  {
    accessorKey: 'telegramStatus',
    meta: { label: 'Telegram' },
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Telegram" className="justify-center" />
    ),
    cell: ({ row }) => (
      <Centered>
        <TelegramStatusCell variant="simple" status={row.original.telegramStatus} />
      </Centered>
    ),
  },
  {
    accessorKey: 'signalStatus',
    meta: { label: 'Signal' },
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Signal" className="justify-center" />
    ),
    cell: ({ row }) => (
      <Centered>
        <SignalStatusCell status={row.original.signalStatus} />
      </Centered>
    ),
  },
  {
    id: 'nome',
    accessorFn: (row) => fullName(row),
    meta: { label: 'Nome' },
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Nome" className="justify-center" />
    ),
    cell: ({ row }) => {
      if (row.original.telegramStatus !== 'found') {
        return (
          <Centered>
            <span className="text-sm text-muted-foreground">
              {TELEGRAM_LOOKUP_LABELS.not_resolved}
            </span>
          </Centered>
        )
      }

      const nome = fullName(row.original)
      return (
        <Centered>
          {nome ? <TruncatedHoverCell value={nome} /> : <span className="text-muted-foreground">—</span>}
        </Centered>
      )
    },
  },
  {
    accessorKey: 'username',
    meta: { label: 'Username' },
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Username" className="justify-center" />
    ),
    cell: ({ row }) => {
      const username = row.original.username.trim()
      if (row.original.telegramStatus !== 'found' || !username) {
        return <Centered><span className="text-muted-foreground">—</span></Centered>
      }

      return (
        <Centered>
          <a
            href={`https://t.me/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap font-medium text-[#229ED9] hover:underline"
          >
            @{username}
          </a>
        </Centered>
      )
    },
  },
  {
    accessorKey: 'bio',
    meta: { label: 'Bio' },
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Bio" className="justify-center" />
    ),
    cell: ({ row }) => {
      const bio = row.original.bio.trim()
      if (row.original.telegramStatus !== 'found' || !bio) {
        return <Centered><span className="text-muted-foreground">—</span></Centered>
      }

      return (
        <Centered>
          <TruncatedHoverCell value={bio} />
        </Centered>
      )
    },
  },
  {
    accessorKey: 'avatarUrl',
    meta: { label: 'Avatar' },
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Avatar" className="justify-center" />
    ),
    cell: ({ row }) => (
      <Centered>
        <AvatarPreviewCell
          url={row.original.avatarUrl}
          alt={fullName(row.original) || row.original.username || 'Avatar'}
          showDefault={row.original.telegramStatus === 'found'}
        />
      </Centered>
    ),
  },
  {
    accessorKey: 'consultadoEm',
    meta: { label: 'Consulta' },
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Consulta" className="justify-center" />
    ),
    cell: ({ row }) => (
      <Centered>
        <span className="whitespace-nowrap text-muted-foreground">
          {row.original.consultadoEm
            ? formatDateAndHours(row.original.consultadoEm)
            : '—'}
        </span>
      </Centered>
    ),
  },
]

export const simpleQueryColumns: ColumnDef<SimpleQueryResult>[] = [
  ...simpleQueryDataColumns,
  createCopyRowActionColumn<SimpleQueryResult>({
    formatRow: formatSimpleQueryRow,
    getAriaLabel: (row) => `Copiar linha de ${formatPhoneLabel(row)}`,
  }),
]
