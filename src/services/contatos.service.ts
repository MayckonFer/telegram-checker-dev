import { authApi } from '@/lib/axios'
import type { ContatosListResponse, ListContatosParams } from '@/types/numbercheck-api'

export async function listContatos(params: ListContatosParams = {}) {
  const { data } = await authApi.get<ContatosListResponse>('/contatos', {
    params: {
      q: params.q ?? '',
      canal: params.canal ?? 'telegram',
      page: params.page ?? 1,
      limit: params.limit ?? 50,
    },
  })

  return data
}
