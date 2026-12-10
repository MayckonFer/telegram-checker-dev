import type { LucideIcon } from 'lucide-react'
import { Fragment } from 'react'
import { Link } from 'react-router-dom'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { cn } from '@/lib/utils'

/** Ícone de página: cinza escuro no claro, claro no escuro (sem preto absoluto). */
export const PAGE_ICON_CLASSNAME = 'size-4 shrink-0 text-zinc-700 dark:text-zinc-200'

export type PageBreadcrumbItem = {
  label: string
  href?: string
  icon?: LucideIcon
  className?: string
}

type PageBreadcrumbProps = {
  items: PageBreadcrumbItem[]
  className?: string
}

function BreadcrumbLabel({
  label,
  icon: Icon,
  className,
}: {
  label: string
  icon?: LucideIcon
  className?: string
}) {
  return (
    <span className={cn('inline-flex h-5 min-w-0 items-center gap-2 leading-none', className)}>
      {Icon ? <Icon className={cn(PAGE_ICON_CLASSNAME, 'block')} aria-hidden="true" /> : null}
      <span className="truncate leading-none">{label}</span>
    </span>
  )
}

export function PageBreadcrumb({ items, className }: PageBreadcrumbProps) {
  if (!items.length) {
    return null
  }

  const lastIndex = items.length - 1

  return (
    <Breadcrumb className={className}>
      <BreadcrumbList className="items-center text-md leading-none">
        {items.map((item, index) => {
          const isCurrent = index === lastIndex
          const content = (
            <BreadcrumbLabel label={item.label} icon={item.icon} className={item.className} />
          )

          return (
            <Fragment key={`${item.label}-${item.href ?? index}`}>
              {index > 0 ? <BreadcrumbSeparator /> : null}
              <BreadcrumbItem className="items-center leading-none">
                {isCurrent ? (
                  <h1
                    className="m-0 inline-flex max-w-full items-center text-md font-medium leading-none text-muted-foreground"
                    aria-current="page"
                  >
                    {content}
                  </h1>
                ) : item.href ? (
                  <BreadcrumbLink asChild>
                    <Link to={item.href} className="inline-flex items-center leading-none">
                      {content}
                    </Link>
                  </BreadcrumbLink>
                ) : (
                  <span className="inline-flex items-center leading-none text-muted-foreground">
                    {content}
                  </span>
                )}
              </BreadcrumbItem>
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
