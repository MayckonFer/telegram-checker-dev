import { authApi } from "@/lib/axios"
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

export async function listUsers() {
  const { data } = await authApi.get<ApiUser[]>("/users")
  return Array.isArray(data) ? data : []
}

export async function createUser(payload: CreateUserRequest) {
  const { data } = await authApi.post<ApiUser>("/users", payload)
  return data
}

export async function updateUser(
  id: number | string,
  payload: UpdateUserRequest
) {
  const { data } = await authApi.put<ApiUser>(`/users/${id}`, payload)
  return data
}

export async function adjustUserCredito(
  id: number | string,
  payload: AdjustUserCreditoRequest
): Promise<AdjustUserCreditoResponse> {
  const { data } = await authApi.post<AdjustUserCreditoResponse>(
    `/users/${id}/credito`,
    payload
  )

  return {
    credito: Number(data.credito),
    historico_id: Number(data.historico_id),
  }
}
