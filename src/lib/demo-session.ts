import { UserRole } from "@/enums/user-role.enum"

import {
  getAccessToken,
  getAuthUser,
  setAuthTokens,
  setAuthUser,
  type AuthUser,
} from "@/lib/auth-token"

/** UI clone: sessão demo fixa (sem login). */
export const DEMO_USER: AuthUser = {
  id: "1",
  name: "Usuário Demo",
  email: "demo@telegramchecker.com.br",
  role: UserRole.Admin,
  credito: 1000,
  ativo: true,
}

export function ensureDemoSession() {
  if (!getAccessToken()) {
    setAuthTokens("ui-demo-token")
  }

  if (!getAuthUser()) {
    setAuthUser(DEMO_USER)
  }

  return getAuthUser() ?? DEMO_USER
}
