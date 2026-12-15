import { useQuery } from '@tanstack/react-query'

import { useAuth } from '@/context/auth-provider'
import { getConfig } from '@/services/config.service'
import { getPedido, listAllPedidoItens } from '@/services/pedidos.service'
import {
  canAccessProcessamentoResults,
  isProcessamentoPending,
} from '@/utils/format-processamento-status.util'

import { FILE_RETENTION_DAYS } from '../constants'
import { mapPedidoContatos } from '../mappers/map-pedido-contato'
import { mapPedidoToCheckerFile } from '../mappers/map-pedido-to-checker-file'
import { checkerQueryKeys } from '../query-keys'
import { isCheckerFileExpired } from '../utils'

export function useCheckerPedidoController(pedidoId: string) {
  const { isAuthenticated } = useAuth()
  const enabled = isAuthenticated && Boolean(pedidoId)

  const configQuery = useQuery({
    queryKey: checkerQueryKeys.config(),
    queryFn: getConfig,
    enabled,
    staleTime: 5 * 60 * 1000,
  })

  const exportDiasLimite = configQuery.data?.export_dias_limite ?? FILE_RETENTION_DAYS

  const pedidoQuery = useQuery({
    queryKey: checkerQueryKeys.pedido(pedidoId),
    queryFn: () => getPedido(pedidoId),
    enabled,
    refetchInterval: (query) => {
      const status = String(query.state.data?.status ?? '')
      return isProcessamentoPending(status) ? 4000 : false
    },
  })

  const pedido = pedidoQuery.data
  const file = pedido ? mapPedidoToCheckerFile(pedido, exportDiasLimite) : null
  const canAccess = file ? canAccessProcessamentoResults(file.status) : false
  const isExpired = file ? isCheckerFileExpired(file.expiresAt) : false
  const isPending = file ? isProcessamentoPending(file.status) : false

  const itensQuery = useQuery({
    queryKey: checkerQueryKeys.pedidoItens(pedidoId),
    queryFn: () => listAllPedidoItens(pedidoId),
    enabled: enabled && canAccess,
  })

  const contatos = mapPedidoContatos(itensQuery.data)
  const isLoadingResults = canAccess && itensQuery.isLoading

  return {
    file,
    contatos,
    exportDiasLimite,
    isLoading: pedidoQuery.isLoading || configQuery.isLoading || isLoadingResults,
    isError: pedidoQuery.isError || (canAccess && itensQuery.isError),
    isFetching: pedidoQuery.isFetching || itensQuery.isFetching,
    canAccess,
    isExpired,
    isPending,
    notFound: pedidoQuery.isError || (!pedidoQuery.isLoading && !pedido),
    refetch: async () => {
      await Promise.all([pedidoQuery.refetch(), itensQuery.refetch()])
    },
  }
}
