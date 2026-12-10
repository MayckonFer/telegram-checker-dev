import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'

import { useAuth } from '@/context/auth-provider'
import { getConfig } from '@/services/config.service'
import { listPedidos } from '@/services/pedidos.service'
import { isProcessamentoPending } from '@/utils/format-processamento-status.util'

import { FILE_RETENTION_DAYS } from './constants'
import { mapPedidoToCheckerFile } from './mappers/map-pedido-to-checker-file'
import { checkerQueryKeys } from './query-keys'
import type { CheckerFile } from './types'

const PEDIDOS_PAGE_LIMIT = 100
const POLL_INTERVAL_MS = 4000

export function useCheckerController() {
  const { isAuthenticated } = useAuth()

  const configQuery = useQuery({
    queryKey: checkerQueryKeys.config(),
    queryFn: getConfig,
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  })

  const exportDiasLimite = configQuery.data?.export_dias_limite ?? FILE_RETENTION_DAYS

  const pedidosQuery = useQuery({
    queryKey: checkerQueryKeys.pedidosList({ page: 1, limit: PEDIDOS_PAGE_LIMIT }),
    queryFn: () => listPedidos({ page: 1, limit: PEDIDOS_PAGE_LIMIT }),
    enabled: isAuthenticated,
    refetchInterval: (query) => {
      const rows = query.state.data?.data ?? []
      const hasPending = rows.some((pedido) =>
        isProcessamentoPending(String(pedido.status ?? '')),
      )
      return hasPending ? POLL_INTERVAL_MS : false
    },
  })

  const pedidos = useMemo<CheckerFile[]>(() => {
    const rows = pedidosQuery.data?.data ?? []
    return rows.map((pedido) => mapPedidoToCheckerFile(pedido, exportDiasLimite))
  }, [exportDiasLimite, pedidosQuery.data?.data])

  return {
    pedidos,
    totalPedidos: pedidosQuery.data?.total ?? pedidos.length,
    exportDiasLimite,
    isLoading: pedidosQuery.isLoading,
    isError: pedidosQuery.isError,
    isFetching: pedidosQuery.isFetching,
    refetch: pedidosQuery.refetch,
  }
}
