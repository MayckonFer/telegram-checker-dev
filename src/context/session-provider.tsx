/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect } from "react"
import { useNavigate } from "react-router-dom"

import { useAuth } from "@/context/auth-provider"
import { setUnauthorizedHandler } from "@/lib/session-unauthorized"

type SessionContextValue = {
  expireSession: () => void
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined)

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const { signOut } = useAuth()

  const expireSession = useCallback(() => {
    signOut()
    navigate("/", { replace: true })
  }, [navigate, signOut])

  useEffect(() => {
    setUnauthorizedHandler(expireSession)

    return () => {
      setUnauthorizedHandler(null)
    }
  }, [expireSession])

  return (
    <SessionContext.Provider value={{ expireSession }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  const context = useContext(SessionContext)

  if (!context) {
    throw new Error("useSession must be used within a SessionProvider")
  }

  return context
}
