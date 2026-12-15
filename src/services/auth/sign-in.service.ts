import { authApi } from "@/lib/axios"
import {
  mapApiUserToAuthUser,
  setAuthTokens,
  setAuthUser,
  type AuthUser,
} from "@/lib/auth-token"

export type SignInRequest = {
  email: string
  password: string
}

export type SignInUser = AuthUser

type SignInApiResponse = {
  token: string
  user: {
    id: number | string
    nome: string
    email: string
    role: string
    credito?: number | string
    base2b_client_id?: number | string | null
  }
}

export type SignInResponse = {
  token: string
  user: SignInUser
}

export async function signIn({
  email,
  password,
}: SignInRequest): Promise<SignInResponse> {
  const { data } = await authApi.post<SignInApiResponse>("/auth/login", {
    email,
    senha: password,
  })

  const user = mapApiUserToAuthUser({
    id: data.user.id,
    nome: data.user.nome,
    email: data.user.email,
    role: data.user.role,
    credito: data.user.credito,
    ativo: true,
  })

  setAuthTokens(data.token)
  setAuthUser(user)

  return {
    token: data.token,
    user,
  }
}
