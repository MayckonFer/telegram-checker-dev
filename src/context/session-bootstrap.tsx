import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"

import { clearAuthTokens, getAccessToken } from "@/lib/auth-token"
import { getMe } from "@/services/auth/get-me.service"

type SessionBootstrapContextValue = {
  isSessionReady: boolean
}

const SessionBootstrapContext = createContext<SessionBootstrapContextValue>({
  isSessionReady: false,
})

export function useSessionBootstrap() {
  return useContext(SessionBootstrapContext)
}

type SessionBootstrapProps = {
  children: ReactNode
}

/** Valida o token salvo com GET /auth/me antes de liberar o app. */
export function SessionBootstrap({ children }: SessionBootstrapProps) {
  const [isSessionReady, setIsSessionReady] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      const token = getAccessToken()

      if (!token) {
        if (!cancelled) setIsSessionReady(true)
        return
      }

      try {
        await getMe()
      } catch {
        clearAuthTokens()
      } finally {
        if (!cancelled) setIsSessionReady(true)
      }
    }

    void bootstrap()

    return () => {
      cancelled = true
    }
  }, [])

  if (!isSessionReady) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <span
            className="size-8 animate-spin rounded-full border-2 border-muted-foreground/25 border-t-primary"
            aria-hidden="true"
          />
          <p className="text-sm text-muted-foreground">Carregando sessão...</p>
        </div>
      </div>
    )
  }

  return (
    <SessionBootstrapContext.Provider value={{ isSessionReady }}>
      {children}
    </SessionBootstrapContext.Provider>
  )
}
