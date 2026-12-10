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

export type SignInResponse = {
  token: string
  user: SignInUser
}

/** UI clone: qualquer e-mail/senha entram (sem API). */
export async function signIn({
  email,
}: SignInRequest): Promise<SignInResponse> {
  await new Promise((resolve) => setTimeout(resolve, 250))

  const user = mapApiUserToAuthUser({
    id: 1,
    nome: email.split("@")[0] || "Usuário Demo",
    email: email.trim() || "demo@example.com",
    role: "admin",
    credito: 1000,
    ativo: true,
  })

  const token = `ui-mock-token-${Date.now()}`

  setAuthTokens(token)
  setAuthUser(user)

  return { token, user }
}
