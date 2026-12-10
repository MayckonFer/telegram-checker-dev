/** Tipos do contrato NumberCheck WhatsApp (API.md). */

export const CHECKER_VARIANTES = [
  "whatsapp_simples",
  "whatsapp_avancado",
] as const
export type CheckerVariante = (typeof CHECKER_VARIANTES)[number]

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
}

export type ConfigVariante = {
  nome: CheckerVariante | string
  task_type: string
  preco_por_10k_usd: number
  exemplo_custo_500?: CustoEstimado | Record<string, unknown>
}

export type ConfigResponse = {
  min_numeros: number
  max_numeros: number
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
  cache_dias: number
  minimo_numeros: number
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

export type PedidoContato = {
  id: number
  canal: string
  valor: string
  classificacao: ContatoClassificacao
  enviado_api: boolean
  status_item: string
  verificacao: PedidoContatoVerificacao | null
}

export type Pedido = {
  id: number
  user_id: number
  canal: string
  variante: CheckerVariante | string
  status: PedidoStatus
  progresso_pct: number
  processados: number
  total_processar: number
  tempo_decorrido: number | string | null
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
  gasto: number
  meta: PedidoMeta | null
  created_at: string
  updated_at: string
  contatos?: PedidoContato[]
}

export type PedidosListResponse = {
  total: number
  page: number
  limit: number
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
}

export type CreditoHistoricoItem = {
  id: number
  user_id: number
  pedido_id: number | null
  tipo: CreditoTipo
  valor: number
  saldo_depois: number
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
  ativo: boolean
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
