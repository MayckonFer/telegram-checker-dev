/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext } from 'react'

type SessionContextValue = {
  expireSession: () => void
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined)

/** UI clone: sessão demo — sem expiração / redirect para login. */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const expireSession = useCallback(() => {
    // no-op
  }, [])

  return (
    <SessionContext.Provider value={{ expireSession }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  const context = useContext(SessionContext)

  if (!context) {
    throw new Error('useSession must be used within a SessionProvider')
  }

  return context
}
