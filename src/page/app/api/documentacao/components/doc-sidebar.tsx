import { BookOpen } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

import { apiDocSections, type ApiDocSection } from '../data'

type DocSidebarProps = {
  activeId: string
  onSelect: (id: string) => void
}

function groupSections(sections: ApiDocSection[]) {
  const groups: { label: string | null; items: ApiDocSection[] }[] = []
  let currentGroup: string | null = null

  for (const section of sections) {
    if (section.group !== currentGroup) {
      currentGroup = section.group ?? null
      groups.push({ label: currentGroup, items: [] })
    }

    groups[groups.length - 1].items.push(section)
  }

  return groups
}

const METHOD_STYLES = {
  GET: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  POST: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  DELETE: 'bg-red-500/15 text-red-600 dark:text-red-400',
} as const

export function DocSidebar({ activeId, onSelect }: DocSidebarProps) {
  const groups = groupSections(apiDocSections)

  return (
    <aside className="w-full shrink-0 lg:w-56">
      <div className="sticky top-4 space-y-4 rounded-xl border bg-card p-4">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          <BookOpen className="size-3.5" />
          Navegação
        </div>

        <nav className="space-y-4">
          {groups.map((group) => (
            <div key={group.label ?? 'intro'} className="space-y-1">
              {group.label ? (
                <p className="px-2 text-[0.65rem] font-semibold tracking-wider text-muted-foreground uppercase">
                  {group.label}
                </p>
              ) : null}

              {group.items.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => onSelect(section.id)}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors',
                    activeId === section.id
                      ? 'bg-accent font-medium text-accent-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  {section.method ? (
                    <Badge
                      variant="outline"
                      className={cn('h-5 px-1.5 text-[0.65rem] font-bold', METHOD_STYLES[section.method])}
                    >
                      {section.method}
                    </Badge>
                  ) : null}
                  <span className="truncate">{section.title}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>
      </div>
    </aside>
  )
}
