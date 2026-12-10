export {
  UserRole,
  USER_ROLE_LABELS,
  canManageTargetUser,
  getAssignableRoles,
  isAdminRole,
} from '@/enums/user-role.enum'
export type { UserRole as UserRoleType } from '@/enums/user-role.enum'

import type { UserRole } from '@/enums/user-role.enum'

export type User = {
  id: string
  name: string
  email: string
  role: UserRole
  credito: number
  ativo: boolean
  created_at: string
  updated_at: string
}
