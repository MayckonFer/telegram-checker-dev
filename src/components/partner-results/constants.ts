export const PARTNER_RESULTS_VIEW_PAGE_SIZES = [20, 50, 100, 200, 500] as const

export const PORTE_FILTER_OPTIONS = ['MEI', 'ME', 'EPP', 'Outras'] as const

export const UF_OPTIONS = [
  'AC',
  'AL',
  'AP',
  'AM',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MT',
  'MS',
  'MG',
  'PA',
  'PB',
  'PR',
  'PE',
  'PI',
  'RJ',
  'RN',
  'RS',
  'RO',
  'RR',
  'SC',
  'SP',
  'SE',
  'TO',
] as const

export const FAIXA_ETARIA_OPTIONS = [
  '0 a 12 anos',
  '13 a 20 anos',
  '21 a 30 anos',
  '31 a 40 anos',
  '41 a 50 anos',
  '51 a 60 anos',
  '61 a 70 anos',
  '71 a 80 anos',
  'Mais de 80 anos',
] as const

export const SITUACAO_CADASTRAL_OPTIONS = ['Ativa', 'Baixada', 'Suspensa', 'Inapta'] as const

export const NATUREZA_JURIDICA_OPTIONS = [
  'Sociedade Empresária Limitada',
  'Empresário Individual',
  'Sociedade Anônima Fechada',
  'Sociedade Anônima Aberta',
  'Empresa Individual de Responsabilidade Limitada',
  'Sociedade Simples Limitada',
] as const

export type CnaeTreeNode = {
  code: string
  label: string
  children?: CnaeTreeNode[]
}

/** Árvore simplificada de CNAE para filtro por seção/divisão */
export const CNAE_TREE: CnaeTreeNode[] = [
  {
    code: '62',
    label: '62 — Atividades dos serviços de tecnologia da informação',
    children: [
      { code: '6201', label: '6201 — Desenvolvimento de programas de computador' },
      { code: '6202', label: '6202 — Consultoria em tecnologia da informação' },
      { code: '6203', label: '6203 — Gestão de infraestrutura de tecnologia' },
    ],
  },
  {
    code: '47',
    label: '47 — Comércio varejista',
    children: [
      { code: '4711', label: '4711 — Comércio varejista em hipermercados' },
      { code: '4712', label: '4712 — Comércio varejista em minimercados' },
      { code: '4781', label: '4781 — Comércio varejista de artigos do vestuário' },
    ],
  },
  {
    code: '41',
    label: '41 — Construção de edifícios',
    children: [
      { code: '4120', label: '4120 — Construção de edifícios' },
      { code: '4211', label: '4211 — Construção de rodovias e ferrovias' },
    ],
  },
  {
    code: '49',
    label: '49 — Transporte terrestre',
    children: [
      { code: '4930', label: '4930 — Transporte rodoviário de carga' },
      { code: '4921', label: '4921 — Transporte rodoviário coletivo' },
    ],
  },
]
