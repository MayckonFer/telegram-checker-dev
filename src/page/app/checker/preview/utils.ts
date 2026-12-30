import { moneyFormat } from '@/utils/money.util'
import type {
  CheckerVariante,
  CreatePedidoRequest,
  CustoEstimado,
  PreviewNumeroMovel,
  PreviewResponse,
} from '@/types/numbercheck-api'

export function isCustoEstimado(value: unknown): value is CustoEstimado {
  if (!value || typeof value !== 'object') return false
  return typeof (value as CustoEstimado).custo_estimado_usd === 'number'
}

export function getPreviewCusto(preview: PreviewResponse | null): CustoEstimado | null {
  if (!preview) return null
  return isCustoEstimado(preview.resumo.custo) ? preview.resumo.custo : null
}

export function getQuantidadeCobravel(
  preview: PreviewResponse | null,
  reprocessarRecentes: boolean,
) {
  if (!preview) return 0

  const novos = preview.resumo.novos ?? preview.novos.length
  const elegiveis =
    preview.resumo.elegiveis_reprocessar ?? preview.elegiveis_reprocessar.length
  const recentes = reprocessarRecentes
    ? (preview.resumo.recentes ?? preview.recentes.length)
    : 0

  return novos + elegiveis + recentes
}

export function collectPreviewWarnings(
  preview: PreviewResponse | null,
  custo?: CustoEstimado | null,
) {
  if (!preview) return [] as string[]

  const { resumo } = preview
  const previewCusto = isCustoEstimado(resumo.custo) ? resumo.custo : null

  return [
    resumo.aviso_invalidos,
    resumo.aviso_fixos,
    resumo.aviso_cadup,
    resumo.aviso_55,
    resumo.aviso_excel,
    custo?.aviso_minimo ?? previewCusto?.aviso_minimo,
  ]
    .filter((value): value is string => Boolean(value && String(value).trim()))
    .map((value) =>
      value
        .replace(/[—–−]/g, ' ')
        .replace(/\s{2,}/g, ' ')
        .trim(),
    )
}

export function buildPedidoMetaFromPreview(preview: PreviewResponse) {
  return {
    contato_valido: preview.resumo.contato_valido,
    fixos: preview.resumo.fixos,
    moveis: preview.resumo.moveis,
    total_linhas: preview.resumo.total_enviados,
    ufs: preview.ufs_mapa,
    ddds: preview.ddds_mapa,
  }
}

function mapNumeros(items: PreviewNumeroMovel[]) {
  return items.map((item) => item.normalizado).filter(Boolean)
}

/** Monta o payload de POST /pedidos a partir do resultado do preview. */
export function buildCreatePedidoFromPreview(
  preview: PreviewResponse,
  variante: CheckerVariante,
  reprocessarRecentes: boolean,
): CreatePedidoRequest {
  const novos = mapNumeros(preview.novos)
  const elegiveis = mapNumeros(preview.elegiveis_reprocessar)
  const recentes = mapNumeros(preview.recentes)

  return {
    variante,
    novos,
    reprocessar: reprocessarRecentes ? [...elegiveis, ...recentes] : elegiveis,
    nao_reprocessar: reprocessarRecentes ? [] : recentes,
    meta: buildPedidoMetaFromPreview(preview),
    reprocessar_recentes: reprocessarRecentes,
  }
}

export function resolveConfirmBlockers(options: {
  preview: PreviewResponse | null
  custo: CustoEstimado | null
  credito: number
  quantidade: number
  minNumeros: number
}): string[] {
  const { preview, custo, credito, quantidade, minNumeros } = options
  const blockers: string[] = []

  if (!preview) {
    blockers.push('Faça o upload e aguarde a análise do arquivo.')
    return blockers
  }

  if (quantidade <= 0) {
    blockers.push('Nenhum número móvel elegível para envio.')
  }

  if (quantidade > 0 && quantidade < minNumeros) {
    blockers.push(`Quantidade abaixo do mínimo de ${minNumeros.toLocaleString('pt-BR')} números.`)
  }

  const estimated = custo?.custo_estimado_brl ?? 0
  if (estimated > credito) {
    blockers.push(
      `Crédito insuficiente. Custo ${moneyFormat(estimated)} · saldo ${moneyFormat(credito)}.`,
    )
  }

  return blockers
}

export type PreviewWizardStep = 'arquivo' | 'analise' | 'confirmar'

export const DEFAULT_VARIANTE: CheckerVariante = 'telegram_telefone'
