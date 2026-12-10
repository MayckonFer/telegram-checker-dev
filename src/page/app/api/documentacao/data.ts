export type ApiDocSection = {
  id: string
  title: string
  group?: string
  method?: 'GET' | 'POST' | 'DELETE'
}

export const API_BASE_URL = 'https://api.telegramchecker.com.br/v1'

export const apiDocSections: ApiDocSection[] = [
  { id: 'introducao', title: 'Introdução' },
  { id: 'autenticacao', title: 'Autenticação', group: 'AUTENTICAÇÃO' },
  { id: 'perfil-verificar', title: 'Verificar perfil', group: 'CHECKER', method: 'POST' },
  { id: 'massa-listar', title: 'Listar consultas', group: 'CONSULTA EM MASSA', method: 'GET' },
  { id: 'massa-enviar', title: 'Enviar arquivo', group: 'CONSULTA EM MASSA', method: 'POST' },
  {
    id: 'massa-resultados',
    title: 'Obter resultados',
    group: 'CONSULTA EM MASSA',
    method: 'GET',
  },
  { id: 'creditos-saldo', title: 'Saldo de créditos', group: 'CRÉDITOS', method: 'GET' },
]

export const apiDocContent: Record<
  string,
  { title: string; description: string; details?: string[]; example?: string }
> = {
  introducao: {
    title: 'Telegram Checker API',
    description:
      'API para verificação de perfis no Telegram: consulte dados de perfis individuais ou processe listas em massa.',
    details: [
      'Todas as requisições devem ser feitas via HTTPS.',
      'Os dados são enviados e recebidos em JSON, exceto upload de arquivos.',
      'Datas seguem o formato ISO 8601 em UTC.',
    ],
  },
  autenticacao: {
    title: 'Autenticação',
    description:
      'Todas as requisições autenticadas devem incluir o token Bearer no header Authorization.',
    example: 'Authorization: Bearer {seu_token}',
  },
  'perfil-verificar': {
    title: 'Verificar perfil',
    description:
      'Verifica um perfil individual do Telegram e retorna dados disponíveis da conta consultada.',
    example: `POST /v1/checker/perfil

{
  "perfil": "usuario.exemplo"
}`,
  },
  'massa-listar': {
    title: 'Listar consultas em massa',
    description: 'Retorna a listagem de arquivos enviados e seus status de processamento.',
    example: 'GET /v1/checker/arquivos',
  },
  'massa-enviar': {
    title: 'Enviar arquivo',
    description: 'Envia um arquivo .csv ou .xlsx com a lista de perfis para verificação em massa.',
    example: 'POST /v1/checker/arquivos',
  },
  'massa-resultados': {
    title: 'Obter resultados',
    description:
      'Retorna os perfis verificados de um arquivo processado, incluindo estatísticas.',
    example: 'GET /v1/checker/arquivos/{id}/resultados',
  },
  'creditos-saldo': {
    title: 'Saldo de créditos',
    description: 'Retorna o saldo atual de créditos da conta autenticada.',
    example: 'GET /v1/creditos/saldo',
  },
}
