import { ChevronDown, ChevronRight } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

import type { CnaeTreeNode } from './constants'
import { getCnaeFilterLabel } from './extract-partner-filter-options'

type CnaeTreeSelectProps = {
  id: string
  label?: string
  tree: CnaeTreeNode[]
  value: string
  onChange: (value: string) => void
  className?: string
}

function CnaeTreeNodeItem({
  node,
  selectedCode,
  onSelect,
  depth = 0,
}: {
  node: CnaeTreeNode
  selectedCode: string
  onSelect: (code: string) => void
  depth?: number
}) {
  const [expanded, setExpanded] = useState(depth === 0)
  const hasChildren = Boolean(node.children?.length)
  const isSelected = selectedCode === node.code

  return (
    <div>
      <div
        className={cn(
          'flex items-center gap-1 rounded-sm py-1 pr-2',
          isSelected && 'bg-primary/10 text-primary',
        )}
        style={{ paddingLeft: `${depth * 12 + 4}px` }}
      >
        {hasChildren ? (
          <button
            type="button"
            className="flex size-6 shrink-0 items-center justify-center rounded-sm hover:bg-muted"
            aria-label={expanded ? 'Recolher' : 'Expandir'}
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? (
              <ChevronDown className="size-3.5" />
            ) : (
              <ChevronRight className="size-3.5" />
            )}
          </button>
        ) : (
          <span className="size-6 shrink-0" />
        )}

        <button
          type="button"
          className="min-w-0 flex-1 truncate text-left text-xs hover:underline"
          onClick={() => onSelect(node.code)}
        >
          {node.label}
        </button>
      </div>

      {hasChildren && expanded
        ? node.children!.map((child) => (
            <CnaeTreeNodeItem
              key={child.code}
              node={child}
              selectedCode={selectedCode}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))
        : null}
    </div>
  )
}

export function CnaeTreeSelect({
  id,
  label = 'CNAE',
  tree,
  value,
  onChange,
  className,
}: CnaeTreeSelectProps) {
  const [open, setOpen] = useState(false)
  const displayLabel = getCnaeFilterLabel(tree, value)
  const hasOptions = tree.length > 0

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label htmlFor={id}>{label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            size="sm"
            disabled={!hasOptions}
            className="h-8 w-45 justify-between font-normal lg:w-55"
          >
            <span className="truncate">
              {hasOptions ? displayLabel : 'Sem opções'}
            </span>
            <ChevronDown className="size-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-80 p-2">
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-border pb-2">
            <span className="text-xs font-medium text-muted-foreground">Selecione por árvore</span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => {
                onChange('')
                setOpen(false)
              }}
            >
              Limpar
            </Button>
          </div>
          <div className="max-h-60 overflow-y-auto">
            {tree.map((node) => (
              <CnaeTreeNodeItem
                key={node.code}
                node={node}
                selectedCode={value}
                onSelect={(code) => {
                  onChange(code)
                  setOpen(false)
                }}
              />
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
