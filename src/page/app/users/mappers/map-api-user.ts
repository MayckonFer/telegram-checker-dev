import { UserRole } from '@/enums/user-role.enum'
import type { ApiUser } from '@/services/users.service'

import type { User } from '../types'

function mapRole(role: string): UserRole {
  if (role === UserRole.Admin) return UserRole.Admin
  if (role === UserRole.Manager) return UserRole.Manager
  return UserRole.User
}

export function mapApiUserToUser(user: ApiUser): User {
  return {
    id: String(user.id),
    name: user.nome,
    email: user.email,
    role: mapRole(String(user.role)),
    credito: Number(user.credito) || 0,
    ativo: user.ativo !== false,
    created_at: user.created_at ?? '',
    updated_at: user.updated_at ?? '',
  }
}
