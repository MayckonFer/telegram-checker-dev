import * as XLSX from 'xlsx'

import { exportPedido } from '@/services/pedidos.service'

export type PedidoExportRow = {
  id: string
  [column: string]: string
}

export type PedidoExportTable = {
  columns: string[]
  rows: PedidoExportRow[]
}

const DATE_COLUMNS = ['data_verificacao', 'verificado_em']

/** Diferença em dias entre a origem do Excel (1899-12-30) e a do Unix. */
const EXCEL_EPOCH_OFFSET_DAYS = 25569
const MS_PER_DAY = 24 * 60 * 60 * 1000

export function isExportDateColumn(column: string) {
  return DATE_COLUMNS.includes(column.toLowerCase())
}

function normalizeHeader(value: unknown) {
  return String(value ?? '').replace(/^\uFEFF/, '').trim()
}

function normalizeCell(column: string, value: unknown) {
  if (value == null) return ''

  // O Excel guarda a data e hora completas (UTC) como número serial.
  if (isExportDateColumn(column) && typeof value === 'number') {
    return new Date(Math.round((value - EXCEL_EPOCH_OFFSET_DAYS) * MS_PER_DAY)).toISOString()
  }

  return String(value).trim()
}

export function parsePedidoExportXlsx(buffer: ArrayBuffer): PedidoExportTable {
  const workbook = XLSX.read(buffer, { type: 'array' })
  const sheet = workbook.Sheets[workbook.SheetNames[0] ?? '']
  if (!sheet) return { columns: [], rows: [] }

  const [header = [], ...lines] = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: true,
    defval: '',
  })

  const columns = header.map(normalizeHeader)

  const rows = lines.flatMap((values, index) => {
    const row: PedidoExportRow = { id: String(index + 1) }
    let hasValue = false

    columns.forEach((column, columnIndex) => {
      if (!column) return
      const value = normalizeCell(column, values[columnIndex])
      row[column] = value
      if (value) hasValue = true
    })

    return hasValue ? [row] : []
  })

  return { columns: columns.filter(Boolean), rows }
}

export async function loadPedidoExportTable(
  id: number | string,
): Promise<PedidoExportTable> {
  // O CSV traz só a data; o XLSX preserva também o horário da verificação.
  const { blob } = await exportPedido(id, 'xlsx')
  return parsePedidoExportXlsx(await blob.arrayBuffer())
}
