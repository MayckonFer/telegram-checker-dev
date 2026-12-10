import { isAxiosError } from "axios"

type ApiErrorBody = {
  erro?: unknown
  detalhe?: unknown
  success?: boolean
  error?: {
    code?: unknown
    message?: unknown
  }
  message?: unknown
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (!isAxiosError(error)) {
    if (error instanceof Error && error.message.trim()) {
      return error.message
    }
    return fallback
  }

  const data = error.response?.data as ApiErrorBody | string | undefined

  if (typeof data === "string" && data.trim()) {
    return data
  }

  if (data && typeof data === "object") {
    if (typeof data.erro === "string" && data.erro.trim()) {
      return data.erro
    }

    if (typeof data.detalhe === "string" && data.detalhe.trim()) {
      return data.detalhe
    }

    if (typeof data.error?.message === "string" && data.error.message.trim()) {
      return data.error.message
    }

    if (typeof data.message === "string" && data.message.trim()) {
      return data.message
    }
  }

  return fallback
}
