import type { ReactNode } from 'react'

import type { MultiSelectOption } from '@/components/multi-select'

export type UploadStage =
  | 'idle'
  | 'uploading'
  | 'failed'
  | 'ready'
  | 'submitting'
  | 'submit-failed'

export type DragFileMeta = {
  name: string
  size: number
}

export type UploadSubmitProgressStats = {
  processados: number
  total: number
  sucesso: number
  erros: number
}

export type UploadSubmitProgress = {
  progress: number
  label?: string
  detail?: string
  stats?: UploadSubmitProgressStats
}

export type UploadSubmitHelpers = {
  reportProgress: (update: UploadSubmitProgress) => void
}

export type UploadFilesColumnSelect = {
  label: string
  placeholder: string
  options: Array<string>
  value: string | null
  onChange: (value: string | null) => void
}

export type UploadFilesOutputColumnsSelect = {
  label: string
  description?: string
  placeholder: string
  options: MultiSelectOption[]
  value: string[]
  onChange: (value: string[]) => void
  loading?: boolean
  disabled?: boolean
  emptyMessage?: string
}

export type UploadFilesProps = {
  trigger: React.ReactNode
  title?: string
  description?: string
  accept?: string
  submitLabel?: string
  cancelLabel?: string
  fileInputLabel?: string
  fileInputPlaceholder?: string
  clearButtonHoverContent?: string
  columnSelect?: UploadFilesColumnSelect
  outputColumnsSelect?: UploadFilesOutputColumnsSelect
  extraContent?: ReactNode
  disabled?: boolean
  loading?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onFileChange?: (file: File | null) => void | Promise<void>
  onSubmit?: (file: File, helpers?: UploadSubmitHelpers) => void | Promise<void>
  className?: string
}
