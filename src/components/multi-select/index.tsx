import { useMemo, useState, type ReactNode } from 'react'
import { Check, ChevronDown, Search, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export type MultiSelectOption = {
  label: ReactNode
  value: string
  /** Texto usado na pesquisa e no resumo do botão quando o label for ReactNode */
  searchText?: string
  /** Impede desmarcar / limpar esta opção */
  locked?: boolean
  /** Agrupa a opção sob um título de categoria (opcional) */
  group?: string
  /** Texto curto exibido abaixo do título do grupo */
  groupDescription?: string
}

export type MultiSelectProps = {
  id?: string
  label?: string
  options: MultiSelectOption[] | string[]
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  disabled?: boolean
  className?: string
  triggerClassName?: string
  contentClassName?: string
}

type OptionGroup = {
  key: string
  title: string | null
  description?: string
  options: MultiSelectOption[]
}

function normalizeOptions(options: MultiSelectOption[] | string[]): MultiSelectOption[] {
  return options.map((option) =>
    typeof option === 'string'
      ? { label: option, value: option, searchText: option }
      : {
          ...option,
          searchText:
            option.searchText ??
            (typeof option.label === 'string' ? option.label : option.value),
        },
  )
}

function getOptionSearchText(option: MultiSelectOption) {
  const base = (
    option.searchText ?? (typeof option.label === 'string' ? option.label : option.value)
  ).toLowerCase()
  const group = option.group?.toLowerCase() ?? ''
  const description = option.groupDescription?.toLowerCase() ?? ''

  return `${base} ${group} ${description}`.trim()
}

function getTriggerLabel(
  selectedValues: string[],
  options: MultiSelectOption[],
  placeholder: string,
): ReactNode {
  if (selectedValues.length === 0) {
    return placeholder
  }

  if (selectedValues.length === 1) {
    const selected = options.find((option) => option.value === selectedValues[0])
    return selected?.label ?? selectedValues[0]
  }

  return `${selectedValues.length} selecionados`
}

function groupOptions(options: MultiSelectOption[]): OptionGroup[] {
  const hasGroups = options.some((option) => Boolean(option.group?.trim()))

  if (!hasGroups) {
    return [{ key: '__all__', title: null, options }]
  }

  const groups: OptionGroup[] = []
  const indexByKey = new Map<string, number>()

  for (const option of options) {
    const title = option.group?.trim() || 'Outros'
    const key = title.toLowerCase()
    const existingIndex = indexByKey.get(key)

    if (existingIndex == null) {
      indexByKey.set(key, groups.length)
      groups.push({
        key,
        title,
        description: option.groupDescription,
        options: [option],
      })
      continue
    }

    const group = groups[existingIndex]
    group.options.push(option)

    if (!group.description && option.groupDescription) {
      group.description = option.groupDescription
    }
  }

  return groups
}

export function MultiSelect({
  id,
  label,
  options,
  value,
  onChange,
  placeholder = 'Todos',
  searchPlaceholder = 'Pesquisar...',
  emptyMessage = 'Nenhum resultado encontrado.',
  disabled = false,
  className,
  triggerClassName,
  contentClassName,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')

  const normalizedOptions = useMemo(() => normalizeOptions(options), [options])

  const filteredOptions = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return normalizedOptions

    return normalizedOptions.filter(
      (option) =>
        getOptionSearchText(option).includes(query) ||
        option.value.toLowerCase().includes(query),
    )
  }, [normalizedOptions, search])

  const optionGroups = useMemo(() => groupOptions(filteredOptions), [filteredOptions])

  const lockedValues = useMemo(
    () =>
      new Set(
        normalizedOptions.filter((option) => option.locked).map((option) => option.value),
      ),
    [normalizedOptions],
  )
  const filteredValues = filteredOptions.map((option) => option.value)
  const unlockedFilteredValues = filteredValues.filter(
    (optionValue) => !lockedValues.has(optionValue),
  )
  const allFilteredSelected =
    filteredValues.length > 0 &&
    filteredValues.every((optionValue) => value.includes(optionValue))
  const someFilteredSelected =
    filteredValues.some((optionValue) => value.includes(optionValue)) && !allFilteredSelected

  function toggleValue(optionValue: string) {
    if (lockedValues.has(optionValue)) {
      return
    }

    if (value.includes(optionValue)) {
      onChange(value.filter((current) => current !== optionValue))
      return
    }

    onChange([...value, optionValue])
  }

  function handleSelectAllFiltered() {
    if (allFilteredSelected) {
      onChange(
        value.filter(
          (current) =>
            lockedValues.has(current) || !unlockedFilteredValues.includes(current),
        ),
      )
      return
    }

    const nextValues = new Set([...value, ...filteredValues])
    onChange([...nextValues])
  }

  function handleClearSearch() {
    setSearch('')
  }

  function handleClearSelection() {
    onChange(Array.from(lockedValues))
    setSearch('')
  }

  function handleClose() {
    setOpen(false)
  }

  const triggerId =
    id ?? (label ? `multi-select-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined)

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label ? <Label htmlFor={triggerId}>{label}</Label> : null}

      <Popover
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen)
          if (!nextOpen) setSearch('')
        }}
      >
        <PopoverTrigger asChild>
          <Button
            id={triggerId}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled || normalizedOptions.length === 0}
            className={cn(
              'h-8 justify-between px-2.5 font-normal',
              value.length === 0 && 'text-muted-foreground',
              triggerClassName,
            )}
          >
            <span className="truncate">
              {normalizedOptions.length === 0
                ? 'Sem opções'
                : getTriggerLabel(value, normalizedOptions, placeholder)}
            </span>
            <ChevronDown className="size-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          onWheel={(event) => event.stopPropagation()}
          className={cn(
            'flex w-max min-w-72 max-w-80 flex-col gap-0 overflow-hidden p-0',
            contentClassName,
          )}
        >
          <div className="flex shrink-0 items-center gap-2.5 border-b px-3 py-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={searchPlaceholder}
                className="h-8 pl-9"
              />
            </div>
            {search ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Limpar pesquisa"
                className="shrink-0 hover:bg-destructive/10 hover:text-destructive"
                onClick={handleClearSearch}
              >
                <X className="size-4" />
              </Button>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-2.5 border-b px-3 py-2.5">
            <Checkbox
              id={`${triggerId}-select-all`}
              checked={allFilteredSelected ? true : someFilteredSelected ? 'indeterminate' : false}
              onCheckedChange={handleSelectAllFiltered}
              disabled={filteredOptions.length === 0}
            />
            <Label
              htmlFor={`${triggerId}-select-all`}
              className="cursor-pointer text-sm leading-none font-normal"
            >
              Todos
            </Label>
          </div>

          <div className="max-h-64 min-h-0 overflow-y-auto overscroll-contain">
            {filteredOptions.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                {emptyMessage}
              </p>
            ) : (
              <div className="flex flex-col gap-1 p-2">
                {optionGroups.map((group) => (
                  <div key={group.key} className="space-y-1">
                    {group.title ? (
                      <div className="sticky top-0 z-10 space-y-0.5 rounded-md bg-popover/95 px-2.5 py-2 backdrop-blur-sm">
                        <p className="text-xs font-semibold tracking-wide text-foreground">
                          {group.title}
                        </p>
                        {group.description ? (
                          <p className="text-[11px] leading-snug text-muted-foreground">
                            {group.description}
                          </p>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="flex flex-col gap-0.5">
                      {group.options.map((option) => {
                        const checked = value.includes(option.value)
                        const isLocked = Boolean(option.locked)
                        const optionId = `${triggerId}-${option.value}`

                        return (
                          <label
                            key={option.value}
                            htmlFor={isLocked ? undefined : optionId}
                            title={
                              isLocked
                                ? 'Coluna padrão — não pode ser desmarcada'
                                : undefined
                            }
                            className={cn(
                              'flex items-center gap-2.5 rounded-md px-2.5 py-2',
                              isLocked
                                ? 'cursor-not-allowed bg-muted/40'
                                : 'cursor-pointer hover:bg-accent',
                            )}
                          >
                            <Checkbox
                              id={optionId}
                              checked={checked}
                              disabled={isLocked}
                              onCheckedChange={() => toggleValue(option.value)}
                            />
                            <span
                              className={cn(
                                'min-w-0 flex-1 truncate text-sm leading-snug',
                                isLocked && 'text-muted-foreground',
                              )}
                            >
                              {option.label}
                            </span>
                            {checked ? (
                              <Check className="ml-auto size-4 shrink-0 text-primary" />
                            ) : null}
                          </label>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 border-t px-3 py-2.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              onClick={handleClearSelection}
              disabled={value.length === 0 && !search}
            >
              Limpar
            </Button>
            <Button type="button" size="sm" onClick={handleClose}>
              Fechar
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
