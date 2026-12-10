import { ArrowLeft, Building2, History } from 'lucide-react'
import { Link } from 'react-router-dom'

import { PageBreadcrumb } from '@/components/page-breadcrumb'
import { UnderConstruction } from '@/components/under-construction'
import { Button } from '@/components/ui/button'

export function HistoricClients() {
  return (
    <div className="container mx-auto space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageBreadcrumb
          items={[
            { label: 'Clientes', href: '/clients', icon: Building2 },
            { label: 'Histórico de créditos', icon: History },
          ]}
        />
        <Button variant="outline" size="sm" asChild>
          <Link to="/clients">
            <ArrowLeft className="size-4" />
            Voltar
          </Link>
        </Button>
      </div>

      <UnderConstruction
        title="Histórico de créditos"
        backHref="/clients"
        backLabel="Voltar para clientes"
        description="Em breve você poderá acompanhar o histórico de créditos dos clientes aqui."
      />
    </div>
  )
}
