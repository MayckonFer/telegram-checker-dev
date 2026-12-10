import { Gift } from 'lucide-react'

import { PageBreadcrumb } from '@/components/page-breadcrumb'
import { UnderConstruction } from '@/components/under-construction'

export function Bonus() {
  return (
    <div className="container mx-auto space-y-6 p-6">
      <PageBreadcrumb items={[{ label: 'Bônus', icon: Gift }]} />
      <UnderConstruction title="Bônus" />
    </div>
  )
}
