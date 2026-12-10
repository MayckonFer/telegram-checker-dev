import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'

import './index.css'
import App from './App.tsx'
import { ThemeProvider } from '@/components/theme-provider.tsx'
import { AuthProvider } from '@/context/auth-provider'
import { SessionBootstrap } from '@/context/session-bootstrap'
import { SessionProvider } from '@/context/session-provider'
import { queryClient } from '@/lib/query-client'
import { CreditsChangeToaster } from '@/page/app/credits/credits-change-toaster'
import { Toaster } from '@/components/ui/sonner'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider defaultTheme="dark" storageKey="telegram-checker-theme">
          <AuthProvider>
            <SessionBootstrap>
              <SessionProvider>
                <App />
                <CreditsChangeToaster />
                <Toaster />
              </SessionProvider>
            </SessionBootstrap>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>,
)
