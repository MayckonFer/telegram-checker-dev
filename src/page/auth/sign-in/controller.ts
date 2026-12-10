import { useMutation } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { toast } from 'sonner'

import { getApiErrorMessage } from '@/lib/api-error'
import { signIn, type SignInRequest } from '@/services/auth/sign-in.service'

export function useSignInController() {
  const signInMutation = useMutation({
    mutationFn: (credentials: SignInRequest) => signIn(credentials),
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 401) {
        toast.error(getApiErrorMessage(error, 'E-mail ou senha inválidos.'))
        return
      }

      toast.error(getApiErrorMessage(error, 'Não foi possível entrar. Tente novamente.'))
    },
  })

  return {
    signIn: signInMutation.mutateAsync,
    isSigningIn: signInMutation.isPending,
  }
}
