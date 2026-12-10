/**
 * UI clone: axios mantido só para tipagem / checagens de erro.
 * Nenhum request real deve partir daqui.
 */
import axios from "axios"

export const authApi = axios.create({
  baseURL: "http://localhost-ui-mock",
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
})

authApi.interceptors.request.use(() => {
  throw new Error(
    "Chamada de API bloqueada neste clone de UI. Use os mocks em @/services."
  )
})
