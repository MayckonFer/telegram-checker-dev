/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react'

import {
  AUTH_CHANGED_EVENT,
  getAuthUser,
  type AuthUser,
} from '@/lib/auth-token'
import { DEMO_USER, ensureDemoSession } from '@/lib/demo-session'

type AuthContextValue = {
  isAuthenticated: boolean
  user: AuthUser | null
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => ensureDemoSession())

  useEffect(() => {
    ensureDemoSession()

    function syncAuthState() {
      setUser(getAuthUser() ?? DEMO_USER)
    }

    window.addEventListener(AUTH_CHANGED_EVENT, syncAuthState)
    window.addEventListener('storage', syncAuthState)

    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, syncAuthState)
      window.removeEventListener('storage', syncAuthState)
    }
  }, [])

  function signOut() {
    // UI clone: login desativado — mantém sessão demo.
    ensureDemoSession()
    setUser(DEMO_USER)
  }

  return (
    <AuthContext.Provider
      value={{ isAuthenticated: true, user, signOut }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}
