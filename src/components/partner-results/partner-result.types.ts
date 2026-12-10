import type { PartnerResultExtendedFields } from '@/components/partner-results/types'

export type CnpjPartnerResult = PartnerResultExtendedFields & {
  id: string
  fileId: string
  cnpj: string
  razaoSocial: string
  porte: string
  nome: string
  idade: number
  faixaEtaria?: string
  cpf: string
  qualificacao: string
  uf: string
  cidade: string
  situacaoCadastral: string
}

export type CpfPartnerResult = PartnerResultExtendedFields & {
  id: string
  fileId: string
  cpf: string
  nome: string
  idade: number
  faixaEtaria?: string
  qualificacao: string
  cnpj: string
  razaoSocial: string
  porte: string
  uf: string
  cidade: string
  situacaoCadastral: string
}
