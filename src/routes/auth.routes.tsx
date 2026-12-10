import type { RouteObject } from 'react-router-dom'

import PrivacyPolicy from '@/page/auth/legal/privacy'
import TermsOfService from '@/page/auth/legal/terms'
import SignIn from '@/page/auth/sign-in'

export const authRoutes: RouteObject[] = [
  {
    path: '/',
    element: <SignIn />,
  },
  {
    path: '/termos-de-servico',
    element: <TermsOfService />,
  },
  {
    path: '/politica-de-privacidade',
    element: <PrivacyPolicy />,
  },
  {
    path: '*',
    element: <SignIn />,
  },
]
