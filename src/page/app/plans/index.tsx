import { WalletCards } from 'lucide-react'

import { PageBreadcrumb } from '@/components/page-breadcrumb'
import { UnderConstruction } from '@/components/under-construction'

export function Plans() {
  return (
    <div className="container mx-auto space-y-6 p-6">
      <PageBreadcrumb items={[{ label: 'Planos', icon: WalletCards }]} />
      <UnderConstruction title="Planos" />
    </div>
  )
}
