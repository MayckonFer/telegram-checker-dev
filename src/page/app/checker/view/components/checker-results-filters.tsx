import { useMemo, useState } from "react"
import { Filter, X } from "lucide-react"

import { useDataTable } from "@/components/data-table/use-data-table"
import { HoverCard } from "@/components/hover-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { CLASSIFICACAO_LABELS, TELEGRAM_FOUND_LABELS } from "../../constants"
import type {
  CheckerPhoneResult,
  ContatoClassificacaoUI,
  TelegramFoundStatus,
} from "../../types"

type ResultsFiltersDraft = {
  numero: string
  whatsapp: TelegramFoundStatus | ""
  classificacao: ContatoClassificacaoUI | ""
}

const EMPTY_FILTERS: ResultsFiltersDraft = {
  numero: "",
  whatsapp: "",
  classificacao: "",
}

const FILTER_COLUMNS = ["numero", "whatsapp", "classificacao"] as const

function hasAppliedFilters(
  table: ReturnType<typeof useDataTable<CheckerPhoneResult>>["table"]
) {
  return FILTER_COLUMNS.some((columnId) => {
    const value = table.getColumn(columnId)?.getFilterValue()
    return typeof value === "string" ? value.trim().length > 0 : Boolean(value)
  })
}

export function CheckerResultsFilters() {
  const { table } = useDataTable<CheckerPhoneResult>()
  const [draft, setDraft] = useState<ResultsFiltersDraft>(EMPTY_FILTERS)
  const filtersApplied = hasAppliedFilters(table)

  const coreRows = table.getCoreRowModel().rows
  const classificacaoOptions = useMemo(
    () =>
      Array.from(
        new Set(coreRows.map((row) => row.original.classificacao))
      ).sort(),
    [coreRows]
  )

  function handleApplyFilters() {
    table.getColumn("numero")?.setFilterValue(draft.numero.trim() || undefined)
    table.getColumn("whatsapp")?.setFilterValue(draft.whatsapp || undefined)
    table
      .getColumn("classificacao")
      ?.setFilterValue(draft.classificacao || undefined)
    table.setPageIndex(0)
  }

  function handleClearFilters() {
    setDraft(EMPTY_FILTERS)
    FILTER_COLUMNS.forEach((columnId) =>
      table.getColumn(columnId)?.setFilterValue(undefined)
    )
    table.setPageIndex(0)
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="checker-results-filter-perfil">Perfil</Label>
        <Input
          id="checker-results-filter-perfil"
          placeholder="Filtrar por perfil..."
          value={draft.numero}
          onChange={(event) =>
            setDraft((prev) => ({ ...prev, numero: event.target.value }))
          }
          className="h-9 w-44"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="checker-results-filter-Telegram">Telegram</Label>
        <Select
          value={draft.whatsapp || "all"}
          onValueChange={(value) =>
            setDraft((prev) => ({
              ...prev,
              whatsapp: value === "all" ? "" : (value as TelegramFoundStatus),
            }))
          }
        >
          <SelectTrigger id="checker-results-filter-Telegram" className="w-40">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {(
              Object.entries(TELEGRAM_FOUND_LABELS) as [
                TelegramFoundStatus,
                string,
              ][]
            ).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="checker-results-filter-classificacao">
          Classificação
        </Label>
        <Select
          value={draft.classificacao || "all"}
          onValueChange={(value) =>
            setDraft((prev) => ({
              ...prev,
              classificacao:
                value === "all" ? "" : (value as ContatoClassificacaoUI),
            }))
          }
        >
          <SelectTrigger
            id="checker-results-filter-classificacao"
            className="w-40"
          >
            <SelectValue placeholder="Todas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            {classificacaoOptions.map((item) => (
              <SelectItem key={item} value={item}>
                {CLASSIFICACAO_LABELS[
                  item as keyof typeof CLASSIFICACAO_LABELS
                ] ?? item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <HoverCard
          content="Aplicar filtros"
          side="top"
          closeDelay={0.5}
          openDelay={0.5}
        >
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
          <HoverCard
            content="Limpar filtros"
            side="top"
            closeDelay={0.5}
            openDelay={0.5}
          >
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
