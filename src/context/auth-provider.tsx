/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react"

import {
  AUTH_CHANGED_EVENT,
  clearAuthTokens,
  getAccessToken,
  getAuthUser,
  isAuthenticated as hasAccessToken,
  type AuthUser,
} from "@/lib/auth-token"

type AuthContextValue = {
  isAuthenticated: boolean
  user: AuthUser | null
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getAuthUser())
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    getAccessToken(),
  )

  useEffect(() => {
    function syncAuthState() {
      setUser(getAuthUser())
      setAccessToken(getAccessToken())
    }

    window.addEventListener(AUTH_CHANGED_EVENT, syncAuthState)
    window.addEventListener("storage", syncAuthState)

    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, syncAuthState)
      window.removeEventListener("storage", syncAuthState)
    }
  }, [])

  function signOut() {
    clearAuthTokens()
    setUser(null)
    setAccessToken(null)
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: Boolean(accessToken) || hasAccessToken(),
        user,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }

  return context
}
