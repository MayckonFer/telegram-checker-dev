import { useEffect, useMemo, useState } from "react"
import { FileSpreadsheet, Loader2, RefreshCw, Upload } from "lucide-react"
import { useNavigate } from "react-router-dom"

import {
  DataTable,
  DataTablePagination,
  DataTableProvider,
  DataTableToolbar,
} from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { UploadFiles } from "@/components/upload-files"
import { isProcessamentoFailed } from "@/utils/format-processamento-status.util"

import { getCheckerColumns } from "../columns"
import {
  getCheckerInputNoun,
  getCheckerNovoPath,
  type CheckerInputType,
} from "../constants"
import { setCheckerPreviewPendingFile } from "../preview-session"
import type { CheckerFile } from "../types"
import { isCheckerFileExpired } from "../utils"
import { CheckerFilters } from "./checker-filters"

type CheckerMassTabProps = {
  inputType: CheckerInputType
  pedidos: CheckerFile[]
  exportDiasLimite: number
  isLoading: boolean
  isError: boolean
  isFetching: boolean
  onRefetch: () => void
}

function downloadExampleSpreadsheet(inputType: CheckerInputType) {
  const content =
    inputType === "email"
      ? ["email", "ana@empresa.com", "joao@empresa.com", "contato@marca.com"].join(
          "\n"
        )
      : ["numero", "11999998888", "21998761234", "41991234567"].join("\n")

  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")

  link.href = url
  link.download = `exemplo-telegram-checker-${inputType}.csv`
  link.rel = "noopener"
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function CheckerMassTab({
  inputType,
  pedidos,
  exportDiasLimite,
  isLoading,
  isError,
  isFetching,
  onRefetch,
}: CheckerMassTabProps) {
  const navigate = useNavigate()
  const [, setExpirationTick] = useState(0)
  const noun = getCheckerInputNoun(inputType)
  const columns = useMemo(() => getCheckerColumns(), [])

  useEffect(() => {
    const hasActiveExpiration = pedidos.some(
      (pedido) => !isCheckerFileExpired(pedido.expiresAt)
    )
    if (!hasActiveExpiration) return

    const id = window.setInterval(() => {
      setExpirationTick((tick) => tick + 1)
    }, 1000)

    return () => window.clearInterval(id)
  }, [pedidos])

  return (
    <section className="space-y-4">
      <div className="max-w-2xl space-y-1">
        <p className="text-sm text-muted-foreground">
          Envie a planilha de {noun}, revise o preview (avisos e custo) e
          depois confirme o pedido.
        </p>
        <p className="text-sm text-muted-foreground">
          <strong className="font-medium text-foreground">Importante:</strong>{" "}
          o resultado fica disponível para download por {exportDiasLimite} dias
          após a criação do pedido.
        </p>
      </div>

      <DataTableProvider
        columns={columns}
        data={pedidos}
        options={{
          pagination: { pageSize: 20 },
          sorting: true,
          filtering: true,
          columnVisibility: true,
        }}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <CheckerFilters />

            <div className="flex shrink-0 items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onRefetch}
                disabled={isFetching}
              >
                {isFetching ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <RefreshCw className="size-4" />
                )}
                Atualizar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadExampleSpreadsheet(inputType)}
              >
                <FileSpreadsheet className="size-4" />
                Exemplo de planilha
              </Button>
              <UploadFiles
                trigger={
                  <Button type="button" size="sm">
                    <Upload className="size-4" />
                    Nova Planilha
                  </Button>
                }
                title={`Nova consulta de ${noun}`}
                description={`Envie um arquivo .csv ou .xlsx com a lista de ${noun}. Em seguida você verá o preview com custo e avisos.`}
                submitLabel="Analisar arquivo"
                accept=".csv,.xlsx,.xls,.txt"
                onSubmit={async (file) => {
                  setCheckerPreviewPendingFile(file, inputType)
                  navigate(getCheckerNovoPath())
                }}
              />
              <DataTableToolbar showSearch={false} />
            </div>
          </div>

          {isError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              Não foi possível carregar os pedidos.{" "}
              <button
                type="button"
                className="underline underline-offset-2"
                onClick={onRefetch}
              >
                Tentar novamente
              </button>
            </div>
          ) : null}

          <DataTable<CheckerFile>
            isLoading={isLoading}
            getRowClassName={(pedido) =>
              isProcessamentoFailed(pedido.status) ||
              isCheckerFileExpired(pedido.expiresAt)
                ? "[&>td:not([data-actions])]:opacity-50"
                : undefined
            }
            emptyMessage="Nenhum pedido encontrado"
            emptyDescription={`Quando você criar uma consulta em massa de ${noun}, o andamento aparece aqui.`}
          />
          <DataTablePagination />
        </div>
      </DataTableProvider>
    </section>
  )
}
