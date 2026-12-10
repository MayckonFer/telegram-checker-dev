import { File, type LucideIcon } from 'lucide-react'
import { flexRender } from '@tanstack/react-table'

import { EmptyStateCard, useLoadingReveal } from '@/components/empty-state-card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

import { useDataTable } from './use-data-table'

const headAlignClass = 'text-left'
const cellAlignClass = 'text-left text-xs text-muted-foreground'
const actionsAlignClass = 'text-right [&>div]:justify-end'

function isActionsColumn(column: { columnDef: { meta?: { variant?: string } } }) {
  return column.columnDef.meta?.variant === 'actions'
}

export interface DataTableProps<TData = unknown> {
  /** Título do empty state (quando não há linhas) */
  emptyMessage?: string
  /** Descrição opcional do empty state */
  emptyDescription?: string
  /** Ícone do empty state */
  emptyIcon?: LucideIcon
  /** Exibe o card de loading no lugar da tabela */
  isLoading?: boolean
  /** Título do estado de loading */
  loadingTitle?: string
  /** Ícone do estado de loading */
  loadingIcon?: LucideIcon
  /** Classes extras do ícone de loading */
  loadingIconClassName?: string
  /** Exibe barra e percentual no loading */
  showLoadingProgress?: boolean
  className?: string
  /** Classe aplicada ao wrapper da tabela (overflow e border) */
  tableWrapperClassName?: string
  /** Classe extra por linha (ex.: linhas com falha mais apagadas) */
  getRowClassName?: (row: TData) => string | undefined
}

/** Header (h-10) + 10 linhas (~3rem cada) — altura fixa só quando pageSize > 10 */
const TEN_ROWS_MAX_HEIGHT_CLASS = '[&>div]:max-h-[calc(2.5rem+10*3rem)]'

/** Loading padrão para listagens de arquivos em consulta em massa */
export const massFilesLoadingProps = {
  loadingTitle: 'Buscando arquivos...',
  loadingIcon: File,
  loadingIconClassName: 'animate-pulse',
  showLoadingProgress: false,
} as const

export function DataTable<TData = unknown>({
  emptyMessage = 'Nenhum resultado.',
  emptyDescription,
  emptyIcon,
  isLoading = false,
  loadingTitle,
  loadingIcon,
  loadingIconClassName,
  showLoadingProgress,
  className,
  tableWrapperClassName,
  getRowClassName,
}: DataTableProps<TData>) {
  const { table } = useDataTable()
  const hasRows = Boolean(table.getRowModel().rows?.length)
  const pageSize = table.getState().pagination.pageSize
  const needsScroll = pageSize > 10
  const { showLoading, shouldFinalize, completeLoading } = useLoadingReveal(isLoading)

  if (showLoading || !hasRows) {
    return (
      <EmptyStateCard
        isLoading={showLoading}
        shouldFinalize={shouldFinalize}
        onFinalizeComplete={completeLoading}
        title={emptyMessage}
        description={emptyDescription}
        icon={emptyIcon}
        loadingTitle={loadingTitle}
        loadingIcon={loadingIcon}
        loadingIconClassName={loadingIconClassName}
        showLoadingProgress={showLoadingProgress}
        className={className}
      />
    )
  }

  return (
    <div className={cn('w-full', className)}>
      <div
        className={cn(
          '[&>div]:rounded-sm [&>div]:border overflow-hidden rounded-md border',
          needsScroll ? TEN_ROWS_MAX_HEIGHT_CLASS : '[&>div]:max-h-none',
          tableWrapperClassName,
        )}
      >
        <Table className="table-auto w-max min-w-full">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="bg-background sticky top-0">
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      key={header.id}
                      className={cn(
                        headAlignClass,
                        isActionsColumn(header.column) && actionsAlignClass,
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && 'selected'}
                className={getRowClassName?.(row.original as TData)}
              >
                {row.getVisibleCells().map((cell) => {
                  const isActions = isActionsColumn(cell.column)

                  return (
                    <TableCell
                      key={cell.id}
                      data-actions={isActions ? '' : undefined}
                      className={cn(cellAlignClass, isActions && actionsAlignClass)}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  )
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

DataTable.displayName = 'DataTable'
