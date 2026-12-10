import { useState } from 'react'

import { ApiBreadcrumb } from '../components/api-breadcrumb'
import { DocContent } from './components/doc-content'
import { DocSidebar } from './components/doc-sidebar'

export function ApiDocumentacao() {
  const [activeSection, setActiveSection] = useState('introducao')

  return (
    <div className="container mx-auto space-y-6 p-6">
      <ApiBreadcrumb page="Documentação" />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <DocSidebar activeId={activeSection} onSelect={setActiveSection} />
        <DocContent sectionId={activeSection} />
      </div>
    </div>
  )
}
