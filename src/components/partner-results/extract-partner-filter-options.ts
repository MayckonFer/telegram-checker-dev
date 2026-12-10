import type { CnaeTreeNode } from './constants'

type PartnerResultRow = {
  uf?: string
  cidade?: string
  faixaEtaria?: string
  qualificacao?: string
  porte?: string
  cnae?: string
  descricaoCnae?: string
  situacaoCadastral?: string
}

export type PartnerFilterOptions = {
  uf: string[]
  cidade: string[]
  faixaEtaria: string[]
  qualificacao: string[]
  porte: string[]
  cnaeTree: CnaeTreeNode[]
  situacaoCadastral: string[]
}

function uniqueSorted(values: Array<string | undefined | null>): string[] {
  return [...new Set(values.map((value) => value?.trim()).filter((value): value is string => Boolean(value && value !== '—')))]
    .sort((a, b) => a.localeCompare(b, 'pt-BR'))
}

function buildCnaeTreeFromRows(rows: PartnerResultRow[]): CnaeTreeNode[] {
  const entries = new Map<string, string>()

  for (const row of rows) {
    const code = row.cnae?.replace(/\D/g, '')

    if (!code) continue

    entries.set(code, row.descricaoCnae?.trim() || code)
  }

  const sections = new Map<string, CnaeTreeNode>()

  for (const [code, description] of entries) {
    const sectionCode = code.slice(0, 2)

    if (!sections.has(sectionCode)) {
      sections.set(sectionCode, {
        code: sectionCode,
        label: `Seção ${sectionCode}`,
        children: [],
      })
    }

    sections.get(sectionCode)!.children!.push({
      code,
      label: `${code} — ${description}`,
    })
  }

  return [...sections.values()]
    .sort((a, b) => a.code.localeCompare(b.code))
    .map((section) => ({
      ...section,
      children: section.children?.sort((a, b) => a.code.localeCompare(b.code)),
    }))
}

export function extractPartnerFilterOptions(rows: PartnerResultRow[]): PartnerFilterOptions {
  return {
    uf: uniqueSorted(rows.map((row) => row.uf)),
    cidade: uniqueSorted(rows.map((row) => row.cidade)),
    faixaEtaria: uniqueSorted(rows.map((row) => row.faixaEtaria)),
    qualificacao: uniqueSorted(rows.map((row) => row.qualificacao)),
    porte: uniqueSorted(rows.map((row) => row.porte)),
    cnaeTree: buildCnaeTreeFromRows(rows),
    situacaoCadastral: uniqueSorted(rows.map((row) => row.situacaoCadastral)),
  }
}

function findCnaeLabelInTree(nodes: CnaeTreeNode[], code: string): string | undefined {
  for (const node of nodes) {
    if (node.code === code) {
      return node.label
    }

    const childLabel = node.children ? findCnaeLabelInTree(node.children, code) : undefined

    if (childLabel) {
      return childLabel
    }
  }

  return undefined
}

export function getCnaeFilterLabel(tree: CnaeTreeNode[], code: string): string {
  if (!code) return 'Todos'

  return findCnaeLabelInTree(tree, code) ?? code
}
