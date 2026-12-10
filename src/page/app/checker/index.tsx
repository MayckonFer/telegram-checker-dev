import { useMemo } from "react"
import { toast } from "sonner"

import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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

  const pedidosByType = useMemo(() => {
    return {
      numero: pedidos.filter((pedido) => pedido.inputType !== "email"),
      email: pedidos.filter((pedido) => pedido.inputType === "email"),
    }
  }, [pedidos])

  return (
    <div className="container mx-auto space-y-6 p-6">
      <CheckerBreadcrumb page="checker" />

      <div className="space-y-6">
        <CheckerSimpleQuery
          description="Selecione o país (DDI) e informe o celular para consultar Telegram e Signal."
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

        <Tabs defaultValue="numero">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-tight">
              Consulta em massa
            </h2>
            <TabsList aria-label="Tipo de consulta">
              <TabsTrigger value="numero" className="min-w-24 px-4">
                Número
              </TabsTrigger>
              <TabsTrigger value="email" className="min-w-24 px-4">
                E-mail
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="numero" className="mt-6 space-y-4">
            <CheckerMassTab
              inputType="numero"
              pedidos={pedidosByType.numero}
              exportDiasLimite={exportDiasLimite}
              isLoading={isLoading}
              isError={isError}
              isFetching={isFetching}
              onRefetch={() => void refetch()}
            />
          </TabsContent>

          <TabsContent value="email" className="mt-6 space-y-4">
            <CheckerMassTab
              inputType="email"
              pedidos={pedidosByType.email}
              exportDiasLimite={exportDiasLimite}
              isLoading={isLoading}
              isError={isError}
              isFetching={isFetching}
              onRefetch={() => void refetch()}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
