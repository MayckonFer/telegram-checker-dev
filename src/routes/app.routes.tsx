import { Navigate, type RouteObject } from 'react-router-dom'

import RootLayout from '@/layouts/root-layout'
import { ApiDocumentacao } from '@/page/app/api/documentacao'
import { ApiHistorico } from '@/page/app/api/historico'
import { Bonus } from '@/page/app/bonus'
import { Checker } from '@/page/app/checker'
import { CheckerPreview } from '@/page/app/checker/preview'
import { CheckerStatistics } from '@/page/app/checker/statistics'
import { CheckerView } from '@/page/app/checker/view'
import { Clients } from '@/page/app/clients'
import { HistoricClients } from '@/page/app/clients/historic-clients'
import { Credits } from '@/page/app/credits'
import { Dashboard } from '@/page/app/dashboard'
import PrivacyPolicy from '@/page/auth/legal/privacy'
import TermsOfService from '@/page/auth/legal/terms'
import { Plans } from '@/page/app/plans'
import { Statement } from '@/page/app/statement'
import { Users } from '@/page/app/users'

export const appRoutes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <Dashboard /> },
      { path: '/checker', element: <Checker /> },
      { path: '/checker/simple', element: <Navigate to="/checker" replace /> },
      { path: '/checker/novo', element: <CheckerPreview /> },
      { path: '/checker/:fileId', element: <CheckerView /> },
      { path: '/checker/:fileId/statistics', element: <CheckerStatistics /> },
      { path: '/api/historico', element: <ApiHistorico /> },
      { path: '/api/documentacao', element: <ApiDocumentacao /> },
      { path: '/credits', element: <Credits /> },
      { path: '/statement', element: <Statement /> },
      { path: '/plans', element: <Plans /> },
      { path: '/bonus', element: <Bonus /> },
      { path: '/clients', element: <Clients /> },
      { path: '/clients/historic-clients', element: <HistoricClients /> },
      { path: '/users', element: <Users /> },
    ],
  },
  {
    path: '/termos-de-servico',
    element: <TermsOfService />,
  },
  {
    path: '/politica-de-privacidade',
    element: <PrivacyPolicy />,
  },
]
