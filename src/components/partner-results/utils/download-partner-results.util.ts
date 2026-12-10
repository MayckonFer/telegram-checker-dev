import * as XLSX from 'xlsx'

import type {
  CnpjPartnerResult,
  CpfPartnerResult,
} from '@/components/partner-results/partner-result.types'
import { formatCnpj, formatCpf } from '@/utils/format-document.util'
import { moneyFormat } from '@/utils/money.util'
import {
  downloadWorkbook,
  withSpreadsheetExtension,
  type SpreadsheetDownloadFormat,
} from '@/utils/spreadsheet-download.util'

export function ensureXlsxFileName(fileName: string): string {
  return withSpreadsheetExtension(fileName, 'xlsx')
}

function formatCapitalSocial(value: number | null): string {
  return value != null ? moneyFormat(value) : '—'
}

function formatOptanteMei(value: boolean | null): string {
  if (value === null || value === undefined) return '—'

  return value ? 'Sim' : 'Não'
}

function writePartnerResultsWorkbook(
  rows: Record<string, string>[],
  sheetName: string,
  fileName: string,
  format: SpreadsheetDownloadFormat,
) {
  const worksheet = XLSX.utils.json_to_sheet(rows)
  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)
  downloadWorkbook(workbook, fileName, format)
}

export function downloadCpfPartnerResults(
  results: CpfPartnerResult[],
  fileName: string,
  format: SpreadsheetDownloadFormat,
) {
  const rows = results.map((result) => ({
    Nome: result.nome || '—',
    CPF: formatCpf(result.cpf),
    Idade: result.faixaEtaria || '—',
    Qualificação: result.qualificacao || '—',
    CNPJ: formatCnpj(result.cnpj),
    'Razão Social': result.razaoSocial || '—',
    Porte: result.porte || '—',
    'Capital Social': formatCapitalSocial(result.capitalSocial),
    CEP: result.cep || '—',
    Nº: result.numero || '—',
    UF: result.uf || '—',
    Cidade: result.cidade || '—',
    CNAE: result.cnae || '—',
    'Descrição CNAE': result.descricaoCnae || '—',
    'Natureza Jurídica': result.naturezaJuridica || '—',
    'Situação Cadastral': result.situacaoCadastral || '—',
    MEI: formatOptanteMei(result.optanteMei),
  }))

  writePartnerResultsWorkbook(rows, 'CPF', fileName, format)
}

export function downloadCnpjPartnerResults(
  results: CnpjPartnerResult[],
  fileName: string,
  format: SpreadsheetDownloadFormat,
) {
  const rows = results.map((result) => ({
    CNPJ: formatCnpj(result.cnpj),
    'Razão Social': result.razaoSocial || '—',
    Porte: result.porte || '—',
    'Capital Social': formatCapitalSocial(result.capitalSocial),
    Nome: result.nome || '—',
    Idade: result.faixaEtaria || '—',
    CPF: formatCpf(result.cpf),
    Qualificação: result.qualificacao || '—',
    CEP: result.cep || '—',
    Nº: result.numero || '—',
    UF: result.uf || '—',
    Cidade: result.cidade || '—',
    CNAE: result.cnae || '—',
    'Descrição CNAE': result.descricaoCnae || '—',
    'Natureza Jurídica': result.naturezaJuridica || '—',
    'Situação Cadastral': result.situacaoCadastral || '—',
    MEI: formatOptanteMei(result.optanteMei),
  }))

  writePartnerResultsWorkbook(rows, 'CNPJ', fileName, format)
}

/** @deprecated Use downloadCpfPartnerResults */
export function downloadCpfPartnerResultsXlsx(results: CpfPartnerResult[], fileName: string) {
  downloadCpfPartnerResults(results, fileName, 'xlsx')
}

/** @deprecated Use downloadCnpjPartnerResults */
export function downloadCnpjPartnerResultsXlsx(results: CnpjPartnerResult[], fileName: string) {
  downloadCnpjPartnerResults(results, fileName, 'xlsx')
}
