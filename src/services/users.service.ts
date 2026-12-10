import { UserRole } from "@/enums/user-role.enum"
import { MOCK_USERS } from "@/mocks/users"
import type {
  AdjustUserCreditoRequest,
  AdjustUserCreditoResponse,
  ApiUser,
  CreateUserRequest,
  UpdateUserRequest,
} from "@/types/numbercheck-api"

export type {
  ApiUser,
  CreateUserRequest,
  UpdateUserRequest,
  AdjustUserCreditoRequest,
}

function delay(ms = 120) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function toApiUser(
  user: (typeof MOCK_USERS)[number],
  index: number
): ApiUser {
  return {
    id: index + 1,
    nome: user.name,
    email: user.email,
    role: user.role === UserRole.Admin ? "admin" : "user",
    credito: 1000 - index * 50,
    ativo: true,
    created_at: user.created_at,
    updated_at: user.updated_at,
  }
}

const usersStore: ApiUser[] = MOCK_USERS.map(toApiUser)

export async function listUsers() {
  await delay()
  return structuredClone(usersStore)
}

export async function createUser(payload: CreateUserRequest) {
  await delay()
  const user: ApiUser = {
    id: Math.max(0, ...usersStore.map((u) => u.id)) + 1,
    nome: payload.nome,
    email: payload.email,
    role: payload.role ?? "user",
    credito: payload.credito ?? 0,
    ativo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  usersStore.push(user)
  return structuredClone(user)
}

export async function updateUser(
  id: number | string,
  payload: UpdateUserRequest
) {
  await delay()
  const index = usersStore.findIndex((user) => user.id === Number(id))
  if (index < 0) throw new Error("Usuário não encontrado (mock).")

  usersStore[index] = {
    ...usersStore[index],
    ...payload,
    updated_at: new Date().toISOString(),
  }

  return structuredClone(usersStore[index])
}

export async function adjustUserCredito(
  id: number | string,
  payload: AdjustUserCreditoRequest
): Promise<AdjustUserCreditoResponse> {
  await delay()
  const user = usersStore.find((item) => item.id === Number(id))
  if (!user) throw new Error("Usuário não encontrado (mock).")

  const current = Number(user.credito) || 0
  user.credito = current + payload.valor

  return {
    credito: Number(user.credito),
    historico_id: Date.now(),
  }
}
