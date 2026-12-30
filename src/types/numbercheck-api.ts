/** Tipos do contrato NumberCheck Telegram. */

export const CHECKER_VARIANTES = ["telegram_telefone"] as const
export type CheckerVariante = (typeof CHECKER_VARIANTES)[number] | string

export const PEDIDO_STATUS = [
  "pendente",
  "processando",
  "finalizado",
  "erro",
  "cancelado",
] as const
export type PedidoStatus = (typeof PEDIDO_STATUS)[number] | string

export const CONTATO_CLASSIFICACOES = ["novo", "reprocessar", "cache"] as const
export type ContatoClassificacao =
  (typeof CONTATO_CLASSIFICACOES)[number] | string

export const CREDITO_TIPOS = [
  "debito_pedido",
  "estorno",
  "ajuste_admin",
] as const
export type CreditoTipo = (typeof CREDITO_TIPOS)[number] | string

export const USER_API_ROLES = ["admin", "user"] as const
export type UserApiRole = (typeof USER_API_ROLES)[number]

export const EXPORT_FORMATOS = ["csv", "xlsx"] as const
export type ExportFormato = (typeof EXPORT_FORMATOS)[number]

export type CustoEstimado = {
  variante: CheckerVariante | string
  quantidade_enviar: number
  minimo_cobranca: number
  quantidade_cobravel: number
  preco_por_10k_usd: number
  custo_estimado_usd: number
  aviso_minimo: string | null
  unitario_efetivo_usd: number
  custo_estimado_brl: number
  preco_por_10k_brl: number
  tamanho_bloco?: number
  preco_por_bloco?: number
  blocos_cobrados?: number
}

export type ConfigVariante = {
  nome: CheckerVariante | string
  task_type: string
  preco_por_10k_usd: number
  preco_por_10k_brl: number
  entrada?: string
  tamanho_bloco?: number
  preco_por_bloco?: number
  exemplo_custo_500?: CustoEstimado | Record<string, unknown>
  exemplo_custo_1000?: CustoEstimado | Record<string, unknown>
}

export type ConfigResponse = {
  canal?: string
  entradas?: string[]
  moeda?: string
  cotacao_usd_brl?: number
  min_linhas?: number
  min_numeros: number
  max_numeros: number
  bloco?: number
  credito_atual?: number
  cache_dias: number
  export_dias_limite: number
  variantes: ConfigVariante[]
  ufs_ddds_brasil: Record<string, unknown> | null
}

export type EstimarCustoRequest = {
  variante?: CheckerVariante
  quantidade?: number
}

export type ParseFileResponse = {
  arquivo: string
  total: number
  numeros: string[]
  excel_notacao_cientifica: number
  aviso_excel: string | null
  canal?: string
  tipo_entrada?: string
  valores?: string[]
}

export type PreviewNumeroBase = {
  normalizado: string
  ddd: string | null
  uf: string | null
}

export type PreviewNumeroMovel = PreviewNumeroBase & {
  canal: string
  encontrado: string | null
  ultima_extracao: string | null
}

export type PreviewResumo = {
  total_enviados: number
  invalidos: number
  contato_valido: number
  fixos: number
  moveis: number
  novos: number
  elegiveis_reprocessar: number
  recentes: number
  ddds_unicos: number
  ufs_unicas: number
  sem_cadup: number
  custo: CustoEstimado | Record<string, unknown>
  custo_arquivo?: CustoEstimado | Record<string, unknown>
  credito_atual?: number
  saldo_suficiente?: boolean
  aviso_saldo?: string | null
  cache_dias: number
  minimo_numeros: number
  minimo_linhas?: number
  tamanho_bloco?: number
  preco_por_bloco?: number
  excel_notacao_cientifica: number
  sem_55_prefixados: number
  aviso_invalidos?: string | null
  aviso_fixos?: string | null
  aviso_cadup?: string | null
  aviso_55?: string | null
  aviso_excel?: string | null
}

export type PreviewResponse = {
  variante: CheckerVariante | string
  canal: string
  tipo_entrada?: string
  task_type: string
  resumo: PreviewResumo
  ufs_mapa: Record<string, number>
  ddds_mapa: Record<string, number>
  invalidos: PreviewNumeroBase[]
  fixos: PreviewNumeroBase[]
  novos: PreviewNumeroMovel[]
  elegiveis_reprocessar: PreviewNumeroMovel[]
  recentes: PreviewNumeroMovel[]
  entrada: {
    tamanho_arquivo: number
    total_linhas: number
    upload_ok: boolean
  }
}

export type PreviewRequest = {
  variante?: CheckerVariante
  numeros?: string[] | string
  file?: File
}

export type PedidoMeta = {
  fixos?: number
  moveis?: number
  contato_valido?: number
  total_linhas?: number
  ufs?: Record<string, number>
  ddds?: Record<string, number>
  [key: string]: unknown
}

export type PedidoContatoVerificacao = {
  encontrado: string | null
  verificado_em: string | null
}

/** Item de GET /pedidos/:id/itens (contrato real usa `tipo`). */
export type PedidoItem = {
  id: number
  tipo?: string
  /** Legado / aliases de mocks. */
  canal?: string
  valor: string
  classificacao: ContatoClassificacao
  enviado_api: boolean
  status_item: string
  verificacao: PedidoContatoVerificacao | null
}

/** @deprecated Preferir PedidoItem */
export type PedidoContato = PedidoItem

export type PedidoItensListResponse = {
  pedido_id?: number
  total: number
  page: number
  limit: number
  pages?: number
  data: PedidoItem[]
}

export type ListPedidoItensParams = {
  page?: number
  limit?: number
}

export type Pedido = {
  id: number
  user_id: number
  canal: string
  entrada?: string
  variante: CheckerVariante | string
  status: PedidoStatus
  progresso_pct: number
  processados: number
  total_processar: number
  tempo_decorrido:
    | number
    | string
    | {
        segundos?: number
        minutos?: number
        label?: string
        created_at?: string
        updated_at?: string
      }
    | null
  task_id: string | null
  task_status: string | null
  task_total: number | null
  task_success: number | null
  task_failure: number | null
  total_itens: number
  extraidos: number
  sucessos: number
  falhas: number
  processando: number
  nao_encontrados: number
  wpp: number
  gasto: number | string
  meta: PedidoMeta | null
  created_at: string
  updated_at: string
  contatos?: PedidoItem[]
}

export type PedidosListResponse = {
  total: number
  page: number
  limit: number
  pages?: number
  data: Pedido[]
}

export type ListPedidosParams = {
  page?: number
  limit?: number
}

export type CreatePedidoRequest = {
  variante?: CheckerVariante
  novos?: string[] | string
  reprocessar?: string[] | string
  nao_reprocessar?: string[] | string
  meta?: PedidoMeta
  file?: File
  usar_preview?: boolean
  reprocessar_recentes?: boolean
}

export type CreatePedidoResponse = {
  pedido: Pedido
  credito: number
  custo_estimado?: number
}

export type CreditoHistoricoItem = {
  id: number
  user_id: number
  pedido_id: number | null
  tipo: CreditoTipo
  valor: number | string
  saldo_depois: number | string
  observacao: string | null
  admin_id: number | null
  created_at: string
}

export type ListCreditoHistoricoParams = {
  limit?: number
  user_id?: number
}

export type ApiUser = {
  id: number
  nome: string
  email: string
  role: UserApiRole | string
  credito: number | string
  ativo?: boolean
  created_at?: string
  updated_at?: string
}

export type CreateUserRequest = {
  nome: string
  email: string
  senha: string
  role?: UserApiRole
  credito?: number
}

export type UpdateUserRequest = {
  nome?: string
  email?: string
  senha?: string
  role?: UserApiRole
  ativo?: boolean
}

export type AdjustUserCreditoRequest = {
  valor: number
  observacao?: string
}

export type AdjustUserCreditoResponse = {
  credito: number
  historico_id: number
}

export type ContatoCacheItem = {
  id: number
  canal: string
  valor: string
  verificacao: PedidoContatoVerificacao | null
  created_at: string
}

export type ContatosListResponse = {
  total: number
  page: number
  limit: number
  data: ContatoCacheItem[]
}

export type ListContatosParams = {
  q?: string
  canal?: string
  page?: number
  limit?: number
}
