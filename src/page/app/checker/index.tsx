import { toast } from "sonner"

import { Separator } from "@/components/ui/separator"
import { getApiErrorMessage } from "@/lib/api-error"
import { lookupMessagingPhone } from "@/services/messaging-lookup.service"
import { removeCaracteres } from "@/utils/remove-caracteres.util"

import { CheckerBreadcrumb } from "./components/checker-breadcrumb"
import { CheckerMassTab } from "./components/checker-mass-tab"
import { useCheckerController } from "./controller"
import { CheckerSimpleQuery } from "./simple/checker-simple-query"

export function Checker() {
  const { pedidos, exportDiasLimite, isLoading, isError, isFetching, refetch } =
    useCheckerController()

  return (
    <div className="container mx-auto space-y-6 p-6">
      <CheckerBreadcrumb page="checker" />

      <div className="space-y-6">
        <CheckerSimpleQuery
          description="Selecione o país (DDI) e informe o celular para consultar no Telegram."
          onSearch={async (phone) => {
            const digits = removeCaracteres(phone)

            if (digits.length < 8) {
              toast.error("Informe um telefone válido.")
              return null
            }

            try {
              return [await lookupMessagingPhone(phone)]
            } catch (error) {
              toast.error(
                getApiErrorMessage(
                  error,
                  "Não foi possível consultar este número."
                )
              )
              return null
            }
          }}
        />

        <Separator />

        <div className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight">
            Consulta em massa
          </h2>
          <CheckerMassTab
            inputType="numero"
            pedidos={pedidos}
            exportDiasLimite={exportDiasLimite}
            isLoading={isLoading}
            isError={isError}
            isFetching={isFetching}
            onRefetch={() => void refetch()}
          />
        </div>
      </div>
    </div>
  )
}
