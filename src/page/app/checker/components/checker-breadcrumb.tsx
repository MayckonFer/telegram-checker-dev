import { BarChart3, Check, FilePlus2, FileText } from 'lucide-react'

import { PageBreadcrumb, type PageBreadcrumbItem } from '@/components/page-breadcrumb'

import { CHECKER_BASE, getCheckerViewPath } from '../constants'

type CheckerBreadcrumbProps =
  | { page: 'checker' }
  | { page: 'novo' }
  | { page: 'view'; fileName: string }
  | { page: 'statistics'; fileName: string; fileId: string }

export function CheckerBreadcrumb(props: CheckerBreadcrumbProps) {
  const root: PageBreadcrumbItem = { label: 'Checker', href: CHECKER_BASE, icon: Check }
  let items: PageBreadcrumbItem[]

  switch (props.page) {
    case 'checker':
      items = [{ label: 'Checker', icon: Check }]
      break
    case 'novo':
      items = [root, { label: 'Nova consulta', icon: FilePlus2 }]
      break
    case 'view':
      items = [
        root,
        { label: props.fileName, icon: FileText, className: 'max-w-50' },
      ]
      break
    case 'statistics':
      items = [
        root,
        {
          label: props.fileName,
          href: getCheckerViewPath(props.fileId),
          icon: FileText,
          className: 'max-w-50',
        },
        { label: 'Estatísticas', icon: BarChart3 },
      ]
      break
  }

  return <PageBreadcrumb items={items} />
}
