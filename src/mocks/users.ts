import { UserRole } from '@/enums/user-role.enum'

export type MockUser = {
  id: string
  name: string
  email: string
  role: UserRole
  client_id: string | null
  client: string
  created_at: string
  updated_at: string
}

export const MOCK_USERS: MockUser[] = [
  {
    id: 'user-1',
    name: 'Admin Telegram Checker',
    email: 'admin@telegramchecker.com.br',
    role: UserRole.Admin,
    client_id: 'client-1',
    client: 'Leadmedia',
    created_at: '2026-01-10T14:30:00.000Z',
    updated_at: '2026-03-01T09:15:00.000Z',
  },
  {
    id: 'user-2',
    name: 'Maria Silva',
    email: 'maria.silva@empresa.com',
    role: UserRole.Manager,
    client_id: 'client-2',
    client: 'Acme Telecom',
    created_at: '2026-02-05T11:00:00.000Z',
    updated_at: '2026-02-20T16:40:00.000Z',
  },
  {
    id: 'user-3',
    name: 'João Souza',
    email: 'joao.souza@empresa.com',
    role: UserRole.User,
    client_id: 'client-2',
    client: 'Acme Telecom',
    created_at: '2026-02-18T08:20:00.000Z',
    updated_at: '2026-02-18T08:20:00.000Z',
  },
  {
    id: 'user-4',
    name: 'Ana Costa',
    email: 'ana.costa@parceiro.com',
    role: UserRole.User,
    client_id: 'client-3',
    client: 'Parceiro Digital',
    created_at: '2026-03-02T13:45:00.000Z',
    updated_at: '2026-03-10T10:05:00.000Z',
  },
]
