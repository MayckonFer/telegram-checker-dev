import type { StatsFromAPI } from '../types'

export type PieChartData = {
  name: string
  value: number
}

export type UfBarData = { uf: string; quantidade: number }
export type DddBarData = { ddd: string; quantidade: number }

export type PhoneStatsData = {
  validosInvalidos: PieChartData[]
  fixosMoveis: PieChartData[]
  ufsFixos: UfBarData[]
  ufsMoveis: UfBarData[]
  dddsFixos: DddBarData[]
  dddsMoveis: DddBarData[]
  fidelidadeMoveis: PieChartData[]
  fidelidadeFixos: PieChartData[]
}

/** Cores que resolvem em SVG (hex), alinhadas à paleta primária Telegram. */
export const CHART_COLORS = [
  '#229ED9',
  '#42A5F5',
  '#f59e0b',
  '#a855f7',
  '#14b8a6',
  '#ec4899',
] as const

export const VALID_INVALID_COLORS = ['#229ED9', '#ef4444'] as const

function groupSmallValues(data: PieChartData[]): PieChartData[] {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  if (total === 0) return data

  const threshold = total * 0.05
  const mainItems = data.filter((item) => item.value >= threshold)
  const smallItems = data.filter((item) => item.value < threshold)

  if (smallItems.length === 0) return data

  const othersValue = smallItems.reduce((sum, item) => sum + item.value, 0)
  const othersNames = smallItems
    .map((item) => `${item.name}: ${((item.value / total) * 100).toFixed(2)}%`)
    .join(', ')

  return [
    ...mainItems.sort((a, b) => b.value - a.value),
    { name: `Outros (${othersNames})`, value: othersValue },
  ]
}

function limitBarData<T extends { quantidade: number }>(data: T[], labelKey: keyof T): T[] {
  if (data.length <= 10) return data

  const top10 = data.slice(0, 10)
  const othersSum = data.slice(10).reduce((sum, item) => sum + item.quantidade, 0)

  if (othersSum > 0) {
    return [...top10, { [labelKey]: 'Outros', quantidade: othersSum } as T]
  }

  return top10
}

function toSortedEntries(record?: Record<string, number> | null) {
  if (!record) return []

  return Object.entries(record)
    .map(([key, quantidade]) => ({ key, quantidade: Number(quantidade) }))
    .sort((a, b) => b.quantidade - a.quantidade)
}

export function buildPhoneStatsData(stats: StatsFromAPI): PhoneStatsData {
  const onlyMovel = Boolean(stats.movel && !stats.fixo)
  const onlyFixo = Boolean(stats.fixo && !stats.movel)

  const dddsMoveis = toSortedEntries(stats.ddd_movel ?? (onlyMovel ? stats.ddd : null)).map(
    ({ key, quantidade }) => ({ ddd: key, quantidade }),
  )
  const dddsFixos = toSortedEntries(stats.ddd_fixo ?? (onlyFixo ? stats.ddd : null)).map(
    ({ key, quantidade }) => ({ ddd: key, quantidade }),
  )
  const ufsMoveis = toSortedEntries(stats.uf_movel ?? (onlyMovel ? stats.uf : null)).map(
    ({ key, quantidade }) => ({ uf: key, quantidade }),
  )
  const ufsFixos = toSortedEntries(stats.uf_fixo ?? (onlyFixo ? stats.uf : null)).map(
    ({ key, quantidade }) => ({ uf: key, quantidade }),
  )

  const fidelidadeMoveis =
    stats.fidelidade && (stats.movel ?? 0) > 0
      ? Object.entries(stats.fidelidade).map(([name, value]) => ({ name, value: Number(value) }))
      : []

  return {
    validosInvalidos: [
      { name: 'Válidos', value: stats.valid ?? 0 },
      { name: 'Inválidos', value: stats.invalid ?? 0 },
    ],
    fixosMoveis: [
      { name: 'Páginas', value: stats.fixo ?? 0 },
      { name: 'Perfis', value: stats.movel ?? 0 },
    ],
    ufsFixos,
    ufsMoveis,
    dddsFixos: limitBarData(dddsFixos, 'ddd'),
    dddsMoveis: limitBarData(dddsMoveis, 'ddd'),
    fidelidadeMoveis: groupSmallValues(fidelidadeMoveis),
    fidelidadeFixos: [],
  }
}
