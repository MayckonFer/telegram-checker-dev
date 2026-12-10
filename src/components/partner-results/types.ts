export type PartnerResultExtendedFields = {
  capitalSocial: number | null
  optanteMei: boolean | null
  faturamento: string | null
  cep: string
  numero: string
  cnae: string
  descricaoCnae: string
  naturezaJuridica: string
}

export const EMPTY_PARTNER_EXTENDED_FIELDS: PartnerResultExtendedFields = {
  capitalSocial: null,
  optanteMei: null,
  faturamento: null,
  cep: '—',
  numero: '—',
  cnae: '—',
  descricaoCnae: '—',
  naturezaJuridica: '—',
}

export function withPartnerExtendedDefaults(
  fields: Partial<PartnerResultExtendedFields> = {},
): PartnerResultExtendedFields {
  return {
    ...EMPTY_PARTNER_EXTENDED_FIELDS,
    ...fields,
  }
}
