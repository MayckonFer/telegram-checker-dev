import type { DragFileMeta } from './types'

export const DEFAULT_UPLOAD_ACCEPT = '.csv,.xls,.xlsx'

export const UPLOAD_FAILURE_ACCENT = {
  border: 'border-red-500/45',
  text: 'text-red-500',
  iconBg: 'bg-red-500/15 text-red-500',
  progressTrack: 'bg-red-500/20',
  progressIndicator: 'bg-red-500',
} as const

export function getAcceptedExtensionsLabel(accept: string) {
  return accept
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .join(', ')
}

export function isAcceptedFile(file: File, accept: string) {
  const extensions = accept
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)

  const fileName = file.name.toLowerCase()

  return extensions.some((extension) => {
    if (extension.startsWith('.')) {
      return fileName.endsWith(extension)
    }

    return file.type === extension
  })
}

export function formatFileSize(bytes: number) {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${bytes} B`
}

export function getFileTypeLabel(file: File) {
  const extension = file.name.includes('.')
    ? file.name.slice(file.name.lastIndexOf('.') + 1).toUpperCase()
    : ''

  if (extension) return extension

  if (file.type) return file.type

  return 'Arquivo'
}

export function getDragFileMeta(dataTransfer: DataTransfer): DragFileMeta | null {
  const fileFromList = dataTransfer.files?.[0]
  if (fileFromList) {
    return { name: fileFromList.name, size: fileFromList.size }
  }

  const items = Array.from(dataTransfer.items ?? [])
  for (const item of items) {
    if (item.kind !== 'file') continue
    const file = item.getAsFile()
    if (file) {
      return { name: file.name, size: file.size }
    }
  }

  return null
}

export function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })
}
