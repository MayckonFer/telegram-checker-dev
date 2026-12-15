import { authApi } from "@/lib/axios"
import {
  mapApiUserToAuthUser,
  setAuthUser,
  type AuthUser,
} from "@/lib/auth-token"

type MeApiResponse = {
  id: number | string
  nome: string
  email: string
  role: string
  credito?: number | string
  ativo?: boolean
  base2b_client_id?: number | string | null
}

export async function getMe(): Promise<AuthUser> {
  const { data } = await authApi.get<MeApiResponse>("/auth/me")

  const user = mapApiUserToAuthUser({
    id: data.id,
    nome: data.nome,
    email: data.email,
    role: data.role,
    credito: data.credito,
    ativo: data.ativo,
  })

  setAuthUser(user)
  return user
}
