import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'

import { useAuth } from '@/context/auth-provider'
import { getConfig } from '@/services/config.service'
import { getPedido } from '@/services/pedidos.service'
import {
  canAccessProcessamentoResults,
  isProcessamentoPending,
} from '@/utils/format-processamento-status.util'

import { FILE_RETENTION_DAYS } from '../constants'
import { mapPedidoToCheckerFile } from '../mappers/map-pedido-to-checker-file'
import { checkerQueryKeys } from '../query-keys'
import { isCheckerFileExpired } from '../utils'
import { buildPedidoExportColumns } from './columns'
import { loadPedidoExportTable, type PedidoExportRow } from './parse-pedido-export'

const EMPTY_COLUMNS: string[] = []
const EMPTY_ROWS: PedidoExportRow[] = []

export function useCheckerPedidoController(
  pedidoId: string,
  options: { loadExport?: boolean } = {},
) {
  const { isAuthenticated } = useAuth()
  const enabled = isAuthenticated && Boolean(pedidoId)
  const loadExport = options.loadExport ?? true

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

  const exportQuery = useQuery({
    queryKey: checkerQueryKeys.pedidoExport(pedidoId),
    queryFn: () => loadPedidoExportTable(pedidoId),
    enabled: enabled && loadExport && canAccess && !isExpired,
  })

  const exportColumns = exportQuery.data?.columns ?? EMPTY_COLUMNS
  const rows = exportQuery.data?.rows ?? EMPTY_ROWS
  const columns = useMemo(
    () => buildPedidoExportColumns(exportColumns),
    [exportColumns],
  )

  return {
    file,
    rows,
    columns,
    exportColumns,
    exportDiasLimite,
    isLoading:
      pedidoQuery.isLoading ||
      configQuery.isLoading ||
      (loadExport && canAccess && !isExpired && exportQuery.isLoading),
    isError:
      pedidoQuery.isError ||
      (loadExport && canAccess && !isExpired && exportQuery.isError),
    isFetching: pedidoQuery.isFetching || exportQuery.isFetching,
    canAccess,
    isExpired,
    isPending,
    notFound: pedidoQuery.isError || (!pedidoQuery.isLoading && !pedido),
    refetch: async () => {
      await Promise.all([pedidoQuery.refetch(), exportQuery.refetch()])
    },
  }
}
