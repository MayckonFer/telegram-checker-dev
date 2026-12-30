import type { ReactNode } from 'react'
import { Coins, FileText, Globe, MessageCircle, Phone, Smartphone } from 'lucide-react'

import iconBrasil from '@/assets/icon-brasil.svg'
import { HoverCard } from '@/components/hover-card'
import { Separator } from '@/components/ui/separator'
import { formatNumber } from '@/utils/format-number.util'
import { moneyFormat } from '@/utils/money.util'

import type { CheckerFile } from '../types'

type FileSummaryChipsProps = {
  file: CheckerFile
}

type SummaryItem = {
  key: string
  label: string
  value: string
  icon: ReactNode
}

export function FileSummaryChips({ file }: FileSummaryChipsProps) {
  const items: SummaryItem[] = [
    {
      key: 'total',
      label: 'Total',
      value: formatNumber(file.total),
      icon: <FileText className="size-4 text-primary" aria-hidden />,
    },
    {
      key: 'fixos',
      label: 'Fixos',
      value: formatNumber(file.fixos),
      icon: <Phone className="size-4 text-primary" aria-hidden />,
    },
    {
      key: 'moveis',
      label: 'Móveis',
      value: formatNumber(file.moveis),
      icon: <Smartphone className="size-4 text-primary" aria-hidden />,
    },
    {
      key: 'whatsapp',
      label: 'Encontrados',
      value: formatNumber(file.whatsapp),
      icon: <MessageCircle className="size-4 text-primary" aria-hidden />,
    },
    {
      key: 'ufs',
      label: 'UFs',
      value: formatNumber(file.ufs),
      icon: <img src={iconBrasil} alt="" className="size-4" aria-hidden />,
    },
    {
      key: 'ddds',
      label: 'DDDs',
      value: formatNumber(file.ddds),
      icon: <Globe className="size-4 text-primary" aria-hidden />,
    },
    {
      key: 'gasto',
      label: 'Gasto',
      value: moneyFormat(file.gasto),
      icon: <Coins className="size-4 text-yellow-500" aria-hidden />,
    },
  ]

  return (
    <div className="flex flex-wrap items-center gap-3">
      {items.map((item, index) => (
        <div key={item.key} className="flex items-center gap-3">
          {index > 0 ? <Separator orientation="vertical" className="!h-4" /> : null}
          <HoverCard content={item.label} side="top" closeDelay={0.5} openDelay={0.5}>
            <div className="inline-flex cursor-default items-center gap-2 text-xs tabular-nums text-foreground">
              {item.icon}
              <span>{item.value}</span>
            </div>
          </HoverCard>
        </div>
      ))}
    </div>
  )
}
