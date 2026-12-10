import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import { HoverCard } from '@/components/hover-card'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { getApiErrorMessage } from '@/lib/api-error'
import { downloadPedidoExport } from '@/services/pedidos.service'
import type { ExportFormato } from '@/types/numbercheck-api'

type DownloadBaseButtonProps = {
  fileId: string
  fileName: string
  disabled?: boolean
  disabledReason?: string
}

export function DownloadBaseButton({
  fileId,
  fileName,
  disabled,
  disabledReason,
}: DownloadBaseButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false)

  async function handleDownload(formato: ExportFormato) {
    if (disabled || isDownloading) return

    setIsDownloading(true)

    try {
      await downloadPedidoExport(fileId, formato)
      toast.success(`Download de "${fileName}" (${formato.toUpperCase()}) iniciado.`)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Não foi possível exportar o pedido.'))
    } finally {
      setIsDownloading(false)
    }
  }

  if (disabled) {
    return (
      <HoverCard
        content={disabledReason ?? 'Exportação indisponível.'}
        side="top"
        closeDelay={0.5}
        openDelay={0.5}
      >
        <span className="inline-flex">
          <Button type="button" variant="default" size="sm" disabled>
            <Download className="size-4" />
            Download
          </Button>
        </span>
      </HoverCard>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="default" size="sm" disabled={isDownloading}>
          {isDownloading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
          Download
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          disabled={isDownloading}
          onClick={() => void handleDownload('csv')}
        >
          Exportar CSV
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={isDownloading}
          onClick={() => void handleDownload('xlsx')}
        >
          Exportar XLSX
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
