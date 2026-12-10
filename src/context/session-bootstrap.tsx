import { createContext, useContext, type ReactNode } from 'react'

import { ensureDemoSession } from '@/lib/demo-session'

type SessionBootstrapContextValue = {
  isSessionReady: boolean
}

const SessionBootstrapContext = createContext<SessionBootstrapContextValue>({
  isSessionReady: true,
})

export function useSessionBootstrap() {
  return useContext(SessionBootstrapContext)
}

type SessionBootstrapProps = {
  children: ReactNode
}

/** UI clone: sem bootstrap de API — já entra no app. */
export function SessionBootstrap({ children }: SessionBootstrapProps) {
  ensureDemoSession()

  return (
    <SessionBootstrapContext.Provider value={{ isSessionReady: true }}>
      {children}
    </SessionBootstrapContext.Provider>
  )
}
