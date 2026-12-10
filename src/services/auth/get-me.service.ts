import {
  getAuthUser,
  mapApiUserToAuthUser,
  setAuthUser,
  type AuthUser,
} from "@/lib/auth-token"

/** UI clone: devolve o usuário do localStorage (sem API). */
export async function getMe(): Promise<AuthUser> {
  await new Promise((resolve) => setTimeout(resolve, 80))

  const existing = getAuthUser()
  if (existing) {
    setAuthUser(existing)
    return existing
  }

  const fallback = mapApiUserToAuthUser({
    id: 1,
    nome: "Usuário Demo",
    email: "demo@example.com",
    role: "admin",
    credito: 1000,
    ativo: true,
  })

  setAuthUser(fallback)
  return fallback
}
