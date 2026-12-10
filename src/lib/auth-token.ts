import { UserRole } from '@/enums/user-role.enum'

const ACCESS_TOKEN_KEY = 'telegram-checker:access-token'
const REFRESH_TOKEN_KEY = 'telegram-checker:refresh-token'
const USER_KEY = 'telegram-checker:user'
export const AUTH_CHANGED_EVENT = 'auth:changed'

export type AuthUser = {
  id: string
  name: string
  email: string
  role: UserRole
  credito: number
  ativo: boolean
}

function notifyAuthChanged() {
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT))
}

function parseRole(role: unknown): UserRole {
  if (role === UserRole.Admin) {
    return UserRole.Admin
  }

  if (role === UserRole.Manager) {
    return UserRole.Manager
  }

  return UserRole.User
}

export function mapApiUserToAuthUser(user: {
  id: number | string
  nome?: string
  name?: string
  email: string
  role: string
  credito?: number | string
  ativo?: boolean
}): AuthUser {
  return {
    id: String(user.id),
    name: user.nome ?? user.name ?? '',
    email: user.email,
    role: parseRole(user.role),
    credito: Number(user.credito ?? 0) || 0,
    ativo: user.ativo ?? true,
  }
}

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function getAuthUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY)

  if (!raw) {
    return null
  }

  try {
    const parsed = JSON.parse(raw) as Partial<AuthUser> & { nome?: string }

    if (!parsed.id || !parsed.email) {
      localStorage.removeItem(USER_KEY)
      return null
    }

    return {
      id: String(parsed.id),
      name: parsed.name ?? parsed.nome ?? '',
      email: parsed.email,
      role: parseRole(parsed.role),
      credito: Number(parsed.credito ?? 0) || 0,
      ativo: parsed.ativo ?? true,
    }
  } catch {
    localStorage.removeItem(USER_KEY)
    return null
  }
}

export function setAuthTokens(accessToken: string) {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  notifyAuthChanged()
}

export function setAuthUser(user: AuthUser) {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  notifyAuthChanged()
}

export function clearAuthTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  notifyAuthChanged()
}

export function isAuthenticated(): boolean {
  return Boolean(getAccessToken())
}
