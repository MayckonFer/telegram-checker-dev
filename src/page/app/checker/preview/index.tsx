import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, FileUp, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { formatNumber } from '@/utils/format-number.util'

import { CheckerBreadcrumb } from '../components/checker-breadcrumb'
import { CHECKER_BASE, CHECKER_INPUT_TYPE_LABELS, getCheckerInputNoun } from '../constants'
import { AnalyzingProgress } from './components/analyzing-progress'
import { PreviewCostBlock } from './components/preview-cost-block'
import { PreviewSummary } from './components/preview-summary'
import { PreviewWarnings } from './components/preview-warnings'
import { VarianteSelector } from './components/variante-selector'
import { WizardSteps } from './components/wizard-steps'
import { useCheckerPreviewController } from './controller'
import { collectPreviewWarnings } from './utils'

export function CheckerPreview() {
  const inputRef = useRef<HTMLInputElement>(null)
  const sidebarRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [sidebarHeight, setSidebarHeight] = useState<number | null>(null)

  const {
    step,
    file,
    inputType,
    variante,
    reprocessarRecentes,
    setReprocessarRecentes,
    preview,
    custo,
    credito,
    quantidade,
    minNumeros,
    blockers,
    config,
    isAnalyzing,
    isEstimating,
    runPreview,
    handleVarianteChange,
    handleConfirmPedido,
    isCreatingPedido,
    canConfirm,
  } = useCheckerPreviewController()

  const warnings = collectPreviewWarnings(preview, custo)

  useLayoutEffect(() => {
    const element = sidebarRef.current
    if (!element || !preview) {
      setSidebarHeight(null)
      return
    }

    const updateHeight = () => {
      setSidebarHeight(Math.ceil(element.getBoundingClientRect().height))
    }

    updateHeight()

    const observer = new ResizeObserver(updateHeight)
    observer.observe(element)

    return () => observer.disconnect()
  }, [preview, config?.variantes, isAnalyzing, reprocessarRecentes, blockers.length, custo])

  async function handleFile(nextFile: File | null | undefined) {
    if (!nextFile) return
    await runPreview(nextFile, variante)
  }

  return (
    <div className="container mx-auto space-y-6 p-6">
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.xlsx,.xls,.txt"
        className="hidden"
        onChange={(event) => {
          void handleFile(event.target.files?.[0])
          event.currentTarget.value = ''
        }}
      />

      <div className="flex items-center justify-between gap-3">
        <CheckerBreadcrumb page="novo" />
        <Button variant="outline" size="sm" asChild>
          <Link to={CHECKER_BASE}>
            <ArrowLeft className="size-4" />
            Voltar
          </Link>
        </Button>
      </div>

      <div className="space-y-2">
        <h1 className="text-xl font-semibold tracking-tight">
          Nova consulta em massa · {CHECKER_INPUT_TYPE_LABELS[inputType]}
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Analise o arquivo, revise avisos e confirme o custo antes de criar o pedido. O resultado
          fica disponível para exportação por {config?.export_dias_limite ?? 15} dias.
        </p>
      </div>

      <WizardSteps current={step} />

      {!preview && !isAnalyzing ? (
        <div
          className={`flex min-h-56 cursor-pointer flex-col items-center justify-center gap-3 rounded-md border border-dashed px-6 py-10 text-center transition-colors ${
            isDragging
              ? 'border-primary bg-primary/5'
              : 'border-border/80 bg-muted/10 hover:border-primary/50'
          }`}
          onDragOver={(event) => {
            event.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setIsDragging(false)
            void handleFile(event.dataTransfer.files?.[0])
          }}
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="size-8 text-primary" aria-hidden />
          <div className="space-y-1">
            <p className="text-sm font-medium">Arraste o arquivo ou clique para selecionar</p>
            <p className="text-xs text-muted-foreground">
              CSV, TXT ou XLSX · mínimo {formatNumber(minNumeros)}{' '}
              {getCheckerInputNoun(inputType)}
            </p>
          </div>
        </div>
      ) : null}

      {isAnalyzing ? <AnalyzingProgress active={isAnalyzing} fileName={file?.name} /> : null}

      {preview ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{file?.name ?? 'Arquivo analisado'}</p>
              <p className="text-xs text-muted-foreground">
                {formatNumber(preview.resumo.total_enviados)} linhas · cache{' '}
                {preview.resumo.cache_dias} dias
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
            >
              <FileUp className="size-4" />
              Trocar arquivo
            </Button>
          </div>

          <PreviewSummary
            preview={preview}
            quantidadeEnvio={quantidade}
            reprocessarRecentes={reprocessarRecentes}
          />

          {warnings.length > 0 ? (
            <div className="lg:hidden">
              <PreviewWarnings warnings={warnings} className="max-h-80" />
            </div>
          ) : null}

          <div className="grid items-start gap-6 lg:grid-cols-2">
            <div className="hidden min-w-0 lg:block">
              {warnings.length > 0 ? (
                <PreviewWarnings
                  warnings={warnings}
                  style={
                    sidebarHeight
                      ? { height: sidebarHeight, minHeight: sidebarHeight }
                      : { minHeight: 320 }
                  }
                />
              ) : (
                <div
                  className="flex items-center rounded-md border border-border/70 bg-muted/10 px-4 py-3 text-sm text-muted-foreground"
                  style={
                    sidebarHeight
                      ? { height: sidebarHeight, minHeight: sidebarHeight }
                      : { minHeight: 320 }
                  }
                >
                  Nenhum aviso na análise deste arquivo.
                </div>
              )}
            </div>

            <div ref={sidebarRef} className="min-w-0 space-y-5">
              <VarianteSelector
                value={variante}
                variantes={config?.variantes}
                disabled={isAnalyzing}
                onChange={(next) => {
                  void handleVarianteChange(next)
                }}
              />

              <div className="flex items-center justify-between gap-3 rounded-md border border-border/70 px-3 py-3">
                <div className="space-y-0.5">
                  <Label htmlFor="reprocessar-recentes">Reprocessar cache recente</Label>
                  <p className="text-xs text-muted-foreground">
                    Inclui {getCheckerInputNoun(inputType)} verificados nos últimos {preview.resumo.cache_dias} dias (
                    {formatNumber(preview.recentes.length)}).
                  </p>
                </div>
                <Switch
                  id="reprocessar-recentes"
                  checked={reprocessarRecentes}
                  disabled={isAnalyzing}
                  onCheckedChange={setReprocessarRecentes}
                />
              </div>

              <PreviewCostBlock
                credito={credito}
                custo={custo}
                quantidade={quantidade}
                isEstimating={isEstimating}
              />

              {blockers.length > 0 ? (
                <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-3 text-sm text-destructive">
                  <ul className="space-y-1">
                    {blockers.map((blocker) => (
                      <li key={blocker}>• {blocker}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" disabled={isCreatingPedido} asChild>
                  <Link to={CHECKER_BASE}>Cancelar</Link>
                </Button>
                <Button
                  type="button"
                  disabled={!canConfirm || isAnalyzing || isEstimating || isCreatingPedido}
                  onClick={() => void handleConfirmPedido()}
                >
                  {isCreatingPedido ? 'Criando pedido...' : 'Confirmar pedido'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
