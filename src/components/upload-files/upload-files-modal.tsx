import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type DragEvent,
} from 'react'
import {
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  RefreshCw,
  Replace,
  Trash2,
  Upload,
} from 'lucide-react'

import { MultiSelect } from '@/components/multi-select'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { formatSpreadsheetColumnLabel } from '@/utils/file-headers.util'

import type { DragFileMeta, UploadFilesProps, UploadStage } from './types'
import {
  DEFAULT_UPLOAD_ACCEPT,
  UPLOAD_FAILURE_ACCENT,
  formatFileSize,
  getAcceptedExtensionsLabel,
  getDragFileMeta,
  getFileTypeLabel,
  isAcceptedFile,
  wait,
} from './utils'

export type {
  UploadFilesColumnSelect,
  UploadFilesOutputColumnsSelect,
  UploadFilesProps,
  UploadSubmitHelpers,
  UploadSubmitProgress,
  UploadSubmitProgressStats,
} from './types'

/** Modal reutilizável: anexa o arquivo, configura e envia. O progresso fica na tabela. */
export function UploadFiles({
  trigger,
  title = 'Upload de arquivo',
  description = 'Selecione um arquivo .csv ou .xls para importar.',
  accept = DEFAULT_UPLOAD_ACCEPT,
  submitLabel = 'Enviar',
  cancelLabel = 'Cancelar',
  fileInputLabel = 'Arquivo',
  fileInputPlaceholder = 'Nenhum arquivo selecionado',
  columnSelect,
  outputColumnsSelect,
  extraContent,
  disabled = false,
  loading = false,
  open,
  onOpenChange,
  onFileChange,
  onSubmit,
  className,
}: UploadFilesProps) {
  const inputId = useId()
  const errorId = useId()
  const fileNameId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const ingestIdRef = useRef(0)
  const submitIdRef = useRef(0)
  const progressRef = useRef(0)
  const progressTimerRef = useRef<number | null>(null)

  const [internalOpen, setInternalOpen] = useState(false)
  const [stage, setStage] = useState<UploadStage>('idle')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [progress, setProgress] = useState(0)
  const [failureReason, setFailureReason] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [dragFileMeta, setDragFileMeta] = useState<DragFileMeta | null>(null)

  const isControlled = open !== undefined
  const dialogOpen = isControlled ? open : internalOpen
  const isIngesting = stage === 'uploading'
  const isSubmitting = stage === 'submitting'
  const isLocked = disabled || loading || isIngesting || isSubmitting
  const canCloseDialog = !disabled && !loading && !isSubmitting
  const activeFile = selectedFile ?? pendingFile
  const hasFile =
    (stage === 'ready' || stage === 'submit-failed' || stage === 'submitting') &&
    Boolean(selectedFile)
  const displayProgress = Math.min(100, Math.round(progress))
  const isIngestFailure = stage === 'failed'
  const isSubmitFailure = stage === 'submit-failed'

  const clearProgressTimer = useCallback(() => {
    if (progressTimerRef.current !== null) {
      window.clearInterval(progressTimerRef.current)
      progressTimerRef.current = null
    }
  }, [])

  const setProgressValue = useCallback((value: number) => {
    progressRef.current = value
    setProgress(value)
  }, [])

  const startProgressClimb = useCallback(
    (from = 8) => {
      clearProgressTimer()
      setProgressValue(from)

      progressTimerRef.current = window.setInterval(() => {
        const current = progressRef.current
        if (current >= 90) return

        const remaining = 92 - current
        const step = Math.max(0.4, remaining * 0.08)
        setProgressValue(Math.min(90, Number((current + step).toFixed(1))))
      }, 120)
    },
    [clearProgressTimer, setProgressValue],
  )

  const resetFileState = useCallback(() => {
    ingestIdRef.current += 1
    submitIdRef.current += 1
    clearProgressTimer()
    setStage('idle')
    setSelectedFile(null)
    setPendingFile(null)
    setProgressValue(0)
    setFailureReason(null)
    setIsDragging(false)
    setDragFileMeta(null)

    if (inputRef.current) {
      inputRef.current.value = ''
    }

    void onFileChange?.(null)
  }, [clearProgressTimer, onFileChange, setProgressValue])

  const setDialogOpen = (value: boolean, options?: { force?: boolean }) => {
    if (!value && isSubmitting && !options?.force) return

    if (!isControlled) {
      setInternalOpen(value)
    }

    onOpenChange?.(value)

    if (!value) {
      resetFileState()
    }
  }

  const finishProgress = useCallback(async () => {
    clearProgressTimer()
    const from = Math.max(progressRef.current, 8)
    const start = performance.now()
    const durationMs = Math.max(220, 380 - from * 1.5)

    await new Promise<void>((resolve) => {
      const tick = (now: number) => {
        const ratio = Math.min(1, (now - start) / durationMs)
        setProgressValue(from + (100 - from) * ratio)

        if (ratio < 1) {
          window.requestAnimationFrame(tick)
          return
        }

        setProgressValue(100)
        resolve()
      }

      window.requestAnimationFrame(tick)
    })

    await wait(180)
  }, [clearProgressTimer, setProgressValue])

  const ingestFile = useCallback(
    async (file: File, options?: { preserveProgress?: boolean }) => {
      const preserveProgress = options?.preserveProgress ?? false
      const ingestId = ++ingestIdRef.current

      setPendingFile(file)
      setSelectedFile(null)
      setFailureReason(null)
      setStage('uploading')
      setIsDragging(false)
      setDragFileMeta(null)

      if (!preserveProgress) {
        startProgressClimb(8)
      } else {
        startProgressClimb(Math.max(progressRef.current, 8))
      }

      try {
        if (!isAcceptedFile(file, accept)) {
          throw new Error(
            `Formato inválido. Envie apenas arquivos ${getAcceptedExtensionsLabel(accept)}.`,
          )
        }

        const minimumVisibleMs = preserveProgress ? 500 : 650
        await Promise.all([Promise.resolve(onFileChange?.(file)), wait(minimumVisibleMs)])

        if (ingestId !== ingestIdRef.current) return

        await finishProgress()

        if (ingestId !== ingestIdRef.current) return

        setSelectedFile(file)
        setPendingFile(file)
        setStage('ready')
      } catch (error) {
        if (ingestId !== ingestIdRef.current) return

        clearProgressTimer()
        setStage('failed')
        setFailureReason(
          error instanceof Error && error.message
            ? error.message
            : 'Não foi possível carregar o arquivo.',
        )
      }
    },
    [accept, clearProgressTimer, finishProgress, onFileChange, startProgressClimb],
  )

  const runSubmit = useCallback(async () => {
    if (!selectedFile || !onSubmit) return

    const submitId = ++submitIdRef.current

    setFailureReason(null)
    setStage('submitting')
    setIsDragging(false)
    setDragFileMeta(null)

    try {
      await onSubmit(selectedFile, {
        reportProgress: () => {
          // Progresso do processamento é acompanhado na tabela.
        },
      })

      if (submitId !== submitIdRef.current) return

      setDialogOpen(false, { force: true })
    } catch (error) {
      if (submitId !== submitIdRef.current) return

      setStage('submit-failed')
      setFailureReason(
        error instanceof Error && error.message
          ? error.message
          : 'Não foi possível enviar a consulta.',
      )
    }
  }, [isControlled, onOpenChange, onSubmit, resetFileState, selectedFile])

  useEffect(() => {
    return () => {
      clearProgressTimer()
    }
  }, [clearProgressTimer])

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || isLocked) return
    void ingestFile(file)
  }

  const handleReplace = () => {
    if (isLocked) return
    if (inputRef.current) {
      inputRef.current.value = ''
      inputRef.current.click()
    }
  }

  const handleRetry = () => {
    if (isLocked) return

    if (stage === 'failed' && pendingFile) {
      void ingestFile(pendingFile, { preserveProgress: true })
      return
    }

    if (stage === 'submit-failed' && selectedFile) {
      void runSubmit()
    }
  }

  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    event.preventDefault()
    if (isLocked) return

    setIsDragging(true)
    const meta = getDragFileMeta(event.dataTransfer)
    if (meta) {
      setDragFileMeta(meta)
    }
  }

  const handleDragLeave = (event: DragEvent<HTMLElement>) => {
    event.preventDefault()
    const nextTarget = event.relatedTarget as Node | null
    if (nextTarget && event.currentTarget.contains(nextTarget)) return

    setIsDragging(false)
    setDragFileMeta(null)
  }

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault()
    setIsDragging(false)
    setDragFileMeta(null)
    if (isLocked) return

    const file = event.dataTransfer.files?.[0]
    if (!file) return
    void ingestFile(file)
  }

  const hasValidColumnSelection =
    !columnSelect ||
    (columnSelect.value !== null && columnSelect.options.includes(columnSelect.value))
  const hasValidOutputSelection =
    !outputColumnsSelect ||
    (outputColumnsSelect.options.length > 0 && outputColumnsSelect.value.length > 0)
  const canSubmit =
    (stage === 'ready' || stage === 'submit-failed') &&
    Boolean(selectedFile) &&
    !isLocked &&
    Boolean(onSubmit) &&
    hasValidColumnSelection &&
    hasValidOutputSelection &&
    !outputColumnsSelect?.loading

  const showDropzone = stage === 'idle' || isDragging
  const showIngestTransfer = (isIngesting || isIngestFailure) && activeFile && !isDragging
  const showPreview =
    (stage === 'ready' || stage === 'submit-failed' || stage === 'submitting') &&
    selectedFile &&
    !isDragging
  const showConfig = showPreview

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild disabled={disabled}>
        {trigger}
      </DialogTrigger>

      <DialogContent className={cn('overflow-hidden sm:max-w-lg', className)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>

        <div className="min-w-0 space-y-4">
          <div className="space-y-2">
            <Label htmlFor={inputId}>{fileInputLabel}</Label>

            <input
              ref={inputRef}
              id={inputId}
              type="file"
              accept={accept}
              disabled={isLocked}
              aria-invalid={isIngestFailure || isSubmitFailure}
              aria-describedby={cn(fileNameId, (isIngestFailure || isSubmitFailure) && errorId)}
              className="sr-only"
              onChange={handleFileChange}
            />

            {showDropzone ? (
              <label
                htmlFor={inputId}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                  'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center transition-colors',
                  isLocked
                    ? 'cursor-not-allowed opacity-60'
                    : 'hover:border-primary/50 hover:bg-primary/5',
                  isDragging ? 'border-primary bg-primary/5' : 'border-border bg-muted/20',
                )}
              >
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Upload className="size-4" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    {isDragging ? 'Solte para enviar' : 'Arraste o arquivo ou clique para selecionar'}
                  </p>
                  {isDragging ? (
                    dragFileMeta ? (
                      <>
                        <p id={fileNameId} className="truncate text-xs font-medium text-foreground">
                          {dragFileMeta.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(dragFileMeta.size)}
                        </p>
                      </>
                    ) : (
                      <p id={fileNameId} className="text-xs text-muted-foreground">
                        Solte o arquivo nesta área
                      </p>
                    )
                  ) : (
                    <p id={fileNameId} className="text-xs text-muted-foreground">
                      Formatos aceitos: {getAcceptedExtensionsLabel(accept)}
                    </p>
                  )}
                  <span className="sr-only">{fileInputPlaceholder}</span>
                </div>
              </label>
            ) : null}

            {showIngestTransfer && activeFile ? (
              <div
                className="space-y-3"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div
                  className={cn(
                    'w-full min-w-0 space-y-3 overflow-hidden rounded-xl border px-3 py-3 bg-muted/30',
                    isIngestFailure ? UPLOAD_FAILURE_ACCENT.border : 'border-border',
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-lg',
                        isIngestFailure
                          ? UPLOAD_FAILURE_ACCENT.iconBg
                          : 'bg-primary/10 text-primary',
                      )}
                    >
                      <FileSpreadsheet className="size-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1 overflow-hidden">
                      <p
                        id={fileNameId}
                        className="truncate text-sm font-medium"
                        title={activeFile.name}
                      >
                        {activeFile.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(activeFile.size)}
                      </p>
                      <p className="mt-1 text-xs font-medium text-muted-foreground">
                        {isIngestFailure
                          ? `Pausado em ${displayProgress}%`
                          : 'Carregando arquivo...'}
                      </p>
                    </div>
                    <p
                      className={cn(
                        'shrink-0 text-sm font-semibold tabular-nums',
                        isIngestFailure ? UPLOAD_FAILURE_ACCENT.text : 'text-foreground',
                      )}
                    >
                      {displayProgress}%
                    </p>
                  </div>

                  <Progress
                    value={displayProgress}
                    aria-label={`Progresso do carregamento: ${displayProgress}%`}
                    className={isIngestFailure ? UPLOAD_FAILURE_ACCENT.progressTrack : undefined}
                    indicatorClassName={
                      isIngestFailure ? UPLOAD_FAILURE_ACCENT.progressIndicator : undefined
                    }
                  />
                </div>

                {isIngestFailure ? (
                  <div
                    id={errorId}
                    role="alert"
                    className={cn(
                      'space-y-3 rounded-xl border bg-muted/30 px-3 py-3',
                      UPLOAD_FAILURE_ACCENT.border,
                    )}
                  >
                    <div className="space-y-2">
                      <p className={cn('text-sm font-semibold', UPLOAD_FAILURE_ACCENT.text)}>
                        Falha ao carregar
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {failureReason ?? 'Não foi possível carregar o arquivo.'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isLocked}
                        onClick={handleRetry}
                      >
                        <RefreshCw className="size-4" aria-hidden="true" />
                        Tentar novamente
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isLocked}
                        onClick={handleReplace}
                      >
                        <Replace className="size-4" aria-hidden="true" />
                        Trocar
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            {showPreview && selectedFile ? (
              <div
                className="space-y-3"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div className="w-full min-w-0 overflow-hidden rounded-xl border border-border bg-muted/20 px-3 py-3">
                  <div className="flex items-start gap-3">
                    <div className="flex size-14 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border border-border bg-background text-primary">
                      <FileSpreadsheet className="size-5" aria-hidden="true" />
                      <span className="text-[10px] font-semibold tracking-wide text-muted-foreground">
                        {getFileTypeLabel(selectedFile)}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 overflow-hidden">
                      <p
                        id={fileNameId}
                        className="truncate text-sm font-medium"
                        title={selectedFile.name}
                      >
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {getFileTypeLabel(selectedFile)} · {formatFileSize(selectedFile.size)}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
                        Arquivo pronto para envio
                      </p>
                    </div>
                  </div>

                  {!isSubmitting ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isLocked}
                        onClick={handleReplace}
                      >
                        <Replace className="size-4" aria-hidden="true" />
                        Trocar
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isLocked}
                        onClick={resetFileState}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        Remover
                      </Button>
                    </div>
                  ) : null}
                </div>

                {isSubmitFailure ? (
                  <div
                    id={errorId}
                    role="alert"
                    className={cn(
                      'space-y-3 rounded-xl border bg-muted/30 px-3 py-3',
                      UPLOAD_FAILURE_ACCENT.border,
                    )}
                  >
                    <div className="space-y-2">
                      <p className={cn('text-sm font-semibold', UPLOAD_FAILURE_ACCENT.text)}>
                        Falha no envio
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {failureReason ?? 'Não foi possível enviar o arquivo.'}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isLocked}
                      onClick={handleRetry}
                    >
                      <RefreshCw className="size-4" aria-hidden="true" />
                      Tentar novamente
                    </Button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {columnSelect && showConfig ? (
            <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
              <Label htmlFor={`${inputId}-column`}>{columnSelect.label}</Label>
              <p className="text-xs text-muted-foreground">
                Escolha a coluna da planilha que contém os documentos da consulta.
              </p>

              <Select
                value={columnSelect.value ?? ''}
                onValueChange={(value) => columnSelect.onChange(value || null)}
                disabled={isLocked}
              >
                <SelectTrigger
                  id={`${inputId}-column`}
                  className="w-full bg-background"
                  aria-invalid={hasFile && !hasValidColumnSelection}
                >
                  <SelectValue placeholder={columnSelect.placeholder} />
                </SelectTrigger>

                <SelectContent>
                  {columnSelect.options.map((option) => (
                    <SelectItem key={option} value={option}>
                      {formatSpreadsheetColumnLabel(option)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {!hasValidColumnSelection ? (
                <p role="alert" className="text-xs text-destructive">
                  {columnSelect.placeholder}
                </p>
              ) : null}
            </div>
          ) : null}

          {outputColumnsSelect && showConfig && hasValidColumnSelection ? (
            <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
              <Label>{outputColumnsSelect.label}</Label>
              {outputColumnsSelect.description ? (
                <p className="text-xs text-muted-foreground">{outputColumnsSelect.description}</p>
              ) : null}

              {outputColumnsSelect.loading ? (
                <div className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Carregando colunas de saída...
                </div>
              ) : (
                <MultiSelect
                  options={outputColumnsSelect.options}
                  value={outputColumnsSelect.value}
                  onChange={outputColumnsSelect.onChange}
                  placeholder={outputColumnsSelect.placeholder}
                  emptyMessage={
                    outputColumnsSelect.emptyMessage ?? 'Nenhuma coluna disponível.'
                  }
                  disabled={isLocked || outputColumnsSelect.disabled}
                  className="w-full"
                  triggerClassName="w-full bg-background"
                />
              )}

              {!outputColumnsSelect.loading && !hasValidOutputSelection ? (
                <p role="alert" className="text-xs text-destructive">
                  Selecione ao menos uma coluna de saída.
                </p>
              ) : null}
            </div>
          ) : null}

          {extraContent}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={!canCloseDialog}
            onClick={() => setDialogOpen(false)}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            disabled={isSubmitting || !canSubmit}
            onClick={() => {
              void runSubmit()
            }}
          >
            {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {isSubmitting ? 'Enviando' : submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
