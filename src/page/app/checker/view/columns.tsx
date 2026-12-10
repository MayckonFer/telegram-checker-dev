import type { ColumnDef } from "@tanstack/react-table"
import type { ReactNode } from "react"

import { getCheckboxColumn } from "@/components/data-table/checkbox-column"
import { DataTableColumnHeader } from "@/components/data-table/column-header"
import { createCopyRowActionColumn } from "@/components/simple-query/copy-row-action-column"
import { formatDateAndHours } from "@/utils/date-and-hours.util"
import { formatRowForClipboard } from "@/utils/format-row-for-clipboard.util"

import { TelegramStatusCell } from "../components/telegram-status-cell"
import { CLASSIFICACAO_LABELS, TELEGRAM_FOUND_LABELS } from "../constants"
import type {
  CheckerPhoneResult,
  ContatoClassificacaoUI,
  TelegramFoundStatus,
} from "../types"

function Centered({ children }: { children: ReactNode }) {
  return <div className="flex w-full justify-center text-center">{children}</div>
}

function formatProfileRow(row: CheckerPhoneResult): string {
  return formatRowForClipboard([
    { label: "Perfil", value: row.numero || row.valor },
    {
      label: "Telegram",
      value:
        TELEGRAM_FOUND_LABELS[row.whatsapp as TelegramFoundStatus] ??
        row.whatsapp,
    },
    {
      label: "Classificação",
      value:
        CLASSIFICACAO_LABELS[
          row.classificacao as keyof typeof CLASSIFICACAO_LABELS
        ] ?? row.classificacao,
    },
    {
      label: "Verificado em",
      value: row.verificadoEm ? formatDateAndHours(row.verificadoEm) : "—",
    },
  ])
}

export const checkerResultsColumns: ColumnDef<CheckerPhoneResult>[] = [
  getCheckboxColumn<CheckerPhoneResult>(),
  {
    accessorKey: "numero",
    meta: { label: "Perfil" },
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title="Perfil"
        className="justify-center"
      />
    ),
    filterFn: (row, columnId, filterValue: string) => {
      const query = String(filterValue ?? "").trim().toLowerCase()
      if (!query) return true
      const value = `${row.getValue<string>(columnId)} ${row.original.valor}`.toLowerCase()
      return value.includes(query.replace(/^@/, ""))
    },
    cell: ({ row }) => (
      <Centered>
        <span className="font-medium">
          @{row.getValue<string>("numero") || row.original.valor}
        </span>
      </Centered>
    ),
  },
  {
    accessorKey: "whatsapp",
    meta: { label: "Telegram" },
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title="Telegram"
        className="justify-center"
      />
    ),
    filterFn: "equalsString",
    cell: ({ row }) => (
      <Centered>
        <TelegramStatusCell
          variant="mass"
          status={row.getValue<TelegramFoundStatus>("whatsapp")}
        />
      </Centered>
    ),
  },
  {
    accessorKey: "classificacao",
    meta: { label: "Classificação" },
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title="Classificação"
        className="justify-center"
      />
    ),
    filterFn: "equalsString",
    cell: ({ row }) => {
      const value = row.getValue<ContatoClassificacaoUI>("classificacao")
      return (
        <Centered>
          {CLASSIFICACAO_LABELS[value as keyof typeof CLASSIFICACAO_LABELS] ??
            value}
        </Centered>
      )
    },
  },
  {
    accessorKey: "verificadoEm",
    meta: { label: "Verificado em" },
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title="Verificado em"
        className="justify-center"
      />
    ),
    cell: ({ row }) => {
      const value = row.original.verificadoEm
      return (
        <Centered>
          <span className="whitespace-nowrap text-muted-foreground">
            {value ? formatDateAndHours(value) : "—"}
          </span>
        </Centered>
      )
    },
  },
  createCopyRowActionColumn<CheckerPhoneResult>({
    formatRow: formatProfileRow,
    getAriaLabel: (row) => `Copiar linha de @${row.numero || row.valor}`,
  }),
]
