import axios from "axios"

import { env } from "@/env"
import { clearAuthTokens, getAccessToken } from "@/lib/auth-token"
import { notifyUnauthorized } from "@/lib/session-unauthorized"

export const authApi = axios.create({
  baseURL: env.VITE_API_BASE,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
})

authApi.interceptors.request.use((config) => {
  const accessToken = getAccessToken()

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})

authApi.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = String(error.config?.url ?? "")
    const isLoginRequest = requestUrl.includes("/auth/login")

    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !isLoginRequest
    ) {
      clearAuthTokens()
      notifyUnauthorized()
    }

    return Promise.reject(error)
  },
)
