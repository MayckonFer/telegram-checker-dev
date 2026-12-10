import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

type ChartCardProps = {
  title: string
  subtitle?: string
  hasData: boolean
  children: ReactNode
  className?: string
}

export function ChartCard({ title, subtitle, hasData, children, className }: ChartCardProps) {
  return (
    <div className={cn('rounded-xl border border-border bg-card p-4', className)}>
      <h3 className="mb-1 text-center text-base font-semibold text-card-foreground">{title}</h3>
      {subtitle ? (
        <p className="mb-4 text-center text-sm text-muted-foreground">{subtitle}</p>
      ) : (
        <div className="mb-4" />
      )}
      {hasData ? (
        children
      ) : (
        <div className="flex h-75 items-center justify-center text-sm text-muted-foreground">
          Nenhuma informação disponível
        </div>
      )}
    </div>
  )
}
