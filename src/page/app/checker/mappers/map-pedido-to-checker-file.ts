import { addDays } from 'date-fns'

import type { Pedido } from '@/types/numbercheck-api'

import {
  FILE_RETENTION_DAYS,
  getVarianteLabel,
  type CheckerInputType,
} from '../constants'
import type { CheckerFile, CheckerFileStatus, StatsFromAPI } from '../types'

function parseInputType(value: unknown): CheckerInputType {
  const normalized = String(value ?? '')
    .trim()
    .toLowerCase()

  if (normalized === 'telefone' || normalized === 'numero' || normalized === 'número') {
    return 'numero'
  }

  return 'numero'
}

function mapPedidoStatus(status: string): CheckerFileStatus {
  const normalized = status.trim().toLowerCase()

  if (normalized === 'finalizado') return 'finalizado'
  if (normalized === 'concluido' || normalized === 'concluida') return 'concluido'
  if (normalized === 'pendente') return 'pendente'
  if (normalized === 'processando' || normalized === 'executando') return 'processando'
  if (normalized === 'cancelado') return 'cancelado'
  if (normalized === 'erro' || normalized === 'falhou') return 'erro'

  return 'processando'
}

function countMapKeys(value: unknown) {
  if (!value || typeof value !== 'object') return 0
  return Object.keys(value as Record<string, unknown>).length
}

function toStats(pedido: Pedido): StatsFromAPI {
  const meta = pedido.meta ?? {}
  const ufs =
    meta.ufs && typeof meta.ufs === 'object' ? (meta.ufs as Record<string, number>) : undefined
  const ddds =
    meta.ddds && typeof meta.ddds === 'object' ? (meta.ddds as Record<string, number>) : undefined
  const moveis = typeof meta.moveis === 'number' ? meta.moveis : undefined
  const fixos = typeof meta.fixos === 'number' ? meta.fixos : undefined

  return {
    total: pedido.total_processar || pedido.total_itens || undefined,
    fixo: fixos,
    movel: moveis,
    valid: typeof meta.contato_valido === 'number' ? meta.contato_valido : undefined,
    uf: ufs,
    ddd: ddds,
    // Sem split fixo/móvel na API; usamos os mapas gerais nos gráficos de móveis.
    uf_movel: moveis ? ufs : undefined,
    ddd_movel: moveis ? ddds : undefined,
    uf_fixo: fixos && !moveis ? ufs : undefined,
    ddd_fixo: fixos && !moveis ? ddds : undefined,
    whatsapp: pedido.wpp ?? undefined,
    gasto: Number(pedido.gasto ?? 0) || undefined,
  }
}

export function mapPedidoToCheckerFile(
  pedido: Pedido,
  exportDiasLimite: number = FILE_RETENTION_DAYS,
): CheckerFile {
  const createdAt = new Date(pedido.created_at)
  const meta = pedido.meta ?? {}
  const variante = String(pedido.variante ?? 'telegram_telefone')

  return {
    id: String(pedido.id),
    fileName: typeof meta.fileName === 'string' && meta.fileName.trim()
      ? meta.fileName
      : `Pedido #${pedido.id}`,
    inputType: parseInputType(meta.inputType ?? pedido.entrada),
    variante,
    varianteLabel: getVarianteLabel(variante),
    createdAt,
    expiresAt: addDays(createdAt, exportDiasLimite),
    status: mapPedidoStatus(String(pedido.status ?? '')),
    progress: pedido.progresso_pct,
    processados: pedido.processados ?? 0,
    total: pedido.total_processar || pedido.total_itens || 0,
    fixos: typeof meta.fixos === 'number' ? meta.fixos : 0,
    moveis: typeof meta.moveis === 'number' ? meta.moveis : 0,
    ufs: countMapKeys(meta.ufs),
    ddds: countMapKeys(meta.ddds),
    whatsapp: pedido.wpp ?? 0,
    gasto: Number(pedido.gasto ?? 0) || 0,
    rawStatus: String(pedido.status ?? ''),
    stats: toStats(pedido),
  }
}
