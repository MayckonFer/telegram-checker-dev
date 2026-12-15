import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { useAuth } from '@/context/auth-provider'
import { isAdminRole, type UserRole } from '@/enums/user-role.enum'
import { getApiErrorMessage } from '@/lib/api-error'
import { useInvalidateCredits } from '@/page/app/credits/use-invalidate-credits'
import {
  adjustUserCredito,
  createUser as createUserRequest,
  listUsers,
  updateUser as updateUserRequest,
} from '@/services/users.service'
import { moneyFormat } from '@/utils/money.util'

import type { UserFormValues } from './components/user-form'
import { mapApiUserToUser } from './mappers/map-api-user'
import { usersQueryKeys } from './query-keys'

export function useUsersController() {
  const queryClient = useQueryClient()
  const { user, isAuthenticated } = useAuth()
  const invalidateCredits = useInvalidateCredits()
  const isAdmin = isAdminRole(user?.role)

  const usersQuery = useQuery({
    queryKey: usersQueryKeys.list(),
    queryFn: async () => {
      const data = await listUsers()
      return data.map(mapApiUserToUser)
    },
    enabled: isAuthenticated && isAdmin,
  })

  const createMutation = useMutation({
    mutationFn: async (payload: {
      name: string
      email: string
      password: string
      role: UserRole
      credito?: number
    }) => {
      return createUserRequest({
        nome: payload.name,
        email: payload.email,
        senha: payload.password,
        role: payload.role === 'admin' ? 'admin' : 'user',
        credito: payload.credito ?? 0,
      })
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: usersQueryKeys.list() })
      toast.success('Usuário criado com sucesso.')
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Não foi possível criar o usuário.'))
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({
      userId,
      values,
    }: {
      userId: string
      values: UserFormValues
    }) => {
      return updateUserRequest(userId, {
        nome: values.name.trim(),
        email: values.email.trim(),
        ...(values.password.trim() ? { senha: values.password.trim() } : {}),
        role: values.role === 'admin' ? 'admin' : 'user',
        ativo: values.ativo,
      })
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: usersQueryKeys.list() })
      toast.success('Usuário atualizado com sucesso.')
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Não foi possível atualizar o usuário.'))
    },
  })

  const adjustCreditoMutation = useMutation({
    mutationFn: async ({
      userId,
      valor,
      observacao,
    }: {
      userId: string
      valor: number
      observacao?: string
    }) => {
      return adjustUserCredito(userId, { valor, observacao })
    },
    onSuccess: async (data, variables) => {
      await queryClient.invalidateQueries({ queryKey: usersQueryKeys.list() })

      if (String(user?.id) === String(variables.userId)) {
        await invalidateCredits({
          reason: variables.observacao?.trim() || 'Ajuste de crédito',
        })
      }

      toast.success('Crédito ajustado com sucesso.', {
        description: `Novo saldo: ${moneyFormat(Number(data.credito))}`,
      })
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Não foi possível ajustar o crédito.'))
    },
  })

  async function createUser(payload: {
    name: string
    email: string
    password: string
    role: UserRole
    credito?: number
  }) {
    await createMutation.mutateAsync(payload)
  }

  async function updateUser(userId: string, values: UserFormValues) {
    await updateMutation.mutateAsync({ userId, values })
  }

  async function adjustCredito(userId: string, valor: number, observacao?: string) {
    await adjustCreditoMutation.mutateAsync({ userId, valor, observacao })
  }

  return {
    users: usersQuery.data ?? [],
    isAdmin,
    isLoadingUsers: usersQuery.isLoading,
    isErrorUsers: usersQuery.isError,
    createUser,
    isCreatingUser: createMutation.isPending,
    updateUser,
    isUpdatingUser: updateMutation.isPending,
    adjustCredito,
    isAdjustingCredito: adjustCreditoMutation.isPending,
    refetch: usersQuery.refetch,
  }
}
