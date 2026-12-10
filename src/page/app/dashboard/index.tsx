import {
  BookOpen,
  CheckCheck,
  Coins,
  FileStack,
  History,
  LayoutDashboard,
} from 'lucide-react'

import { AnimatedCreditValue } from '@/components/animated-credit-value'
import { PageBreadcrumb } from '@/components/page-breadcrumb'
import { formatNumber } from '@/utils/format-number.util'
import { MOCK_RECENT_CONSULTATIONS } from '@/mocks/dashboard'
import { useCreditsController } from '@/page/app/credits/controller'

import { QuickAccessCard } from './components/quick-access-card'
import { RecentConsultations } from './components/recent-consultations'
import { StatCard } from './components/stat-card'

const quickAccessItems = [
  {
    title: 'Checker',
    description: 'Verifique perfis do Telegram por número ou e-mail em lote.',
    href: '/checker',
    icon: CheckCheck,
  },
  {
    title: 'Histórico API',
    description: 'Acompanhe as consultas realizadas via API.',
    href: '/api/historico',
    icon: History,
  },
  {
    title: 'Documentação API',
    description: 'Consulte endpoints e exemplos de integração.',
    href: '/api/documentacao',
    icon: BookOpen,
  },
] as const

export function Dashboard() {
  const { credits } = useCreditsController()
  const balance = Number(credits.credits)
  const processedFiles = MOCK_RECENT_CONSULTATIONS.filter((item) => item.type === 'lote').length
  const verifiedNumbers = MOCK_RECENT_CONSULTATIONS.length * 120

  return (
    <div className="container mx-auto space-y-8 p-6">
      <PageBreadcrumb items={[{ label: 'Dashboard', icon: LayoutDashboard }]} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Créditos disponíveis"
          value={<AnimatedCreditValue value={balance} />}
          icon={Coins}
        />
        <StatCard
          title="Arquivos processados"
          value={formatNumber(processedFiles)}
          icon={FileStack}
        />
        <StatCard
          title="Perfis verificados"
          value={formatNumber(verifiedNumbers)}
          icon={CheckCheck}
        />
      </div>

      <section className="space-y-4">
        <h2 className="text-md font-semibold tracking-tight text-foreground">Acesso rápido</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickAccessItems.map((item) => (
            <QuickAccessCard key={`${item.href}-${item.title}`} {...item} />
          ))}
        </div>
      </section>

      <RecentConsultations consultations={MOCK_RECENT_CONSULTATIONS} />
    </div>
  )
}
