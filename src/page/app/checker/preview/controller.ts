import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { useAuth } from '@/context/auth-provider'
import { getApiErrorMessage } from '@/lib/api-error'
import { getAuthUser, setAuthUser } from '@/lib/auth-token'
import { useInvalidateCredits } from '@/page/app/credits/use-invalidate-credits'
import { estimarCusto, getConfig } from '@/services/config.service'
import { createPedido } from '@/services/pedidos.service'
import { createPreview } from '@/services/preview.service'
import { moneyFormat } from '@/utils/money.util'
import type { CheckerVariante, CustoEstimado, PreviewResponse } from '@/types/numbercheck-api'

import { CHECKER_BASE, type CheckerInputType } from '../constants'
import {
  clearCheckerPreviewSession,
  consumeCheckerPreviewPendingFile,
  setCheckerPreviewDraft,
} from '../preview-session'
import { checkerQueryKeys } from '../query-keys'
import {
  buildCreatePedidoFromPreview,
  DEFAULT_VARIANTE,
  getPreviewCusto,
  getQuantidadeCobravel,
  resolveConfirmBlockers,
  type PreviewWizardStep,
} from './utils'

export function useCheckerPreviewController() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const invalidateCredits = useInvalidateCredits()
  const { user } = useAuth()
  const credito = Number(user?.credito ?? 0) || 0
  const bootstrappedRef = useRef(false)

  const [step, setStep] = useState<PreviewWizardStep>('arquivo')
  const [file, setFile] = useState<File | null>(null)
  const [inputType, setInputType] = useState<CheckerInputType>('numero')
  const [variante, setVariante] = useState<CheckerVariante>(DEFAULT_VARIANTE)
  const [reprocessarRecentes, setReprocessarRecentes] = useState(false)
  const [preview, setPreview] = useState<PreviewResponse | null>(null)
  const [custoOverride, setCustoOverride] = useState<CustoEstimado | null>(null)
  const [isEstimating, setIsEstimating] = useState(false)

  const configQuery = useQuery({
    queryKey: checkerQueryKeys.config(),
    queryFn: getConfig,
    staleTime: 5 * 60 * 1000,
  })

  const previewMutation = useMutation({
    mutationFn: async (payload: { file: File; variante: CheckerVariante }) => {
      return createPreview({
        file: payload.file,
        variante: payload.variante,
      })
    },
    onSuccess: (data) => {
      setPreview(data)
      setCustoOverride(null)
      setStep('confirmar')
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Não foi possível analisar o arquivo.'))
      setStep('arquivo')
    },
  })

  const createPedidoMutation = useMutation({
    mutationFn: createPedido,
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Não foi possível criar o pedido.'))
    },
  })

  const runPreview = useCallback(
    async (nextFile: File, nextVariante: CheckerVariante = variante) => {
      setFile(nextFile)
      setVariante(nextVariante)
      setPreview(null)
      setCustoOverride(null)
      setReprocessarRecentes(false)
      setStep('analise')

      try {
        await previewMutation.mutateAsync({ file: nextFile, variante: nextVariante })
      } catch {
        // toast já tratado no onError
      }
    },
    [previewMutation, variante],
  )

  useEffect(() => {
    if (bootstrappedRef.current) return
    bootstrappedRef.current = true

    const pending = consumeCheckerPreviewPendingFile()
    if (!pending) return

    setInputType(pending.inputType)
    void runPreview(pending.file, DEFAULT_VARIANTE)
  }, [runPreview])

  const quantidade = useMemo(
    () => getQuantidadeCobravel(preview, reprocessarRecentes),
    [preview, reprocessarRecentes],
  )

  const custoFromPreview = getPreviewCusto(preview)
  const custo = custoOverride ?? custoFromPreview

  const minNumeros =
    configQuery.data?.min_numeros ??
    configQuery.data?.min_linhas ??
    preview?.resumo.minimo_numeros ??
    preview?.resumo.minimo_linhas ??
    500

  const blockers = useMemo(
    () =>
      resolveConfirmBlockers({
        preview,
        custo,
        credito,
        quantidade,
        minNumeros,
      }),
    [credito, custo, minNumeros, preview, quantidade],
  )

  useEffect(() => {
    if (!preview) return

    if (!reprocessarRecentes) {
      setCustoOverride(null)
      return
    }

    if (preview.recentes.length === 0) {
      setCustoOverride(null)
      return
    }

    const targetQty = getQuantidadeCobravel(preview, true)
    if (targetQty <= 0) return

    let cancelled = false
    setIsEstimating(true)

    void estimarCusto({ variante, quantidade: targetQty })
      .then((data) => {
        if (!cancelled) setCustoOverride(data)
      })
      .catch((error) => {
        if (!cancelled) {
          toast.error(getApiErrorMessage(error, 'Não foi possível estimar o custo.'))
        }
      })
      .finally(() => {
        if (!cancelled) setIsEstimating(false)
      })

    return () => {
      cancelled = true
    }
  }, [preview, reprocessarRecentes, variante])

  async function handleVarianteChange(next: CheckerVariante) {
    if (next === variante) return
    setVariante(next)

    if (file) {
      setStep('analise')
      setPreview(null)
      setCustoOverride(null)
      setReprocessarRecentes(false)

      try {
        await previewMutation.mutateAsync({ file, variante: next })
      } catch {
        // toast já tratado no onError
      }
    }
  }

  async function handleConfirmPedido() {
    if (!file || !preview || blockers.length > 0 || createPedidoMutation.isPending) return

    setCheckerPreviewDraft({
      file,
      variante,
      reprocessarRecentes,
      preview,
    })

    const payload = buildCreatePedidoFromPreview(preview, variante, reprocessarRecentes)
    payload.meta = {
      ...payload.meta,
      fileName: file.name,
      inputType,
    }
    const debitoEstimadoPreview = custo?.custo_estimado_usd

    try {
      const data = await createPedidoMutation.mutateAsync(payload)
      const nextCredito = Number(data.credito)
      const debitoEstimado =
        typeof data.custo_estimado === 'number'
          ? data.custo_estimado
          : debitoEstimadoPreview
      const currentUser = getAuthUser()

      if (currentUser && Number.isFinite(nextCredito)) {
        setAuthUser({
          ...currentUser,
          credito: nextCredito,
        })
      }

      await invalidateCredits({
        reason: `Pedido #${data.pedido.id}`,
      })

      await queryClient.invalidateQueries({ queryKey: checkerQueryKeys.pedidos() })
      clearCheckerPreviewSession()

      toast.success(`Pedido #${data.pedido.id} criado com sucesso.`, {
        description: Number.isFinite(nextCredito)
          ? `Novo saldo: ${moneyFormat(nextCredito)}${
              typeof debitoEstimado === 'number'
                ? ` · débito ~ ${moneyFormat(debitoEstimado)}`
                : ''
            }`
          : undefined,
      })

      navigate(CHECKER_BASE)
    } catch {
      // toast já tratado no onError
    }
  }

  return {
    step,
    setStep,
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
    config: configQuery.data,
    isLoadingConfig: configQuery.isLoading,
    isAnalyzing: previewMutation.isPending || step === 'analise',
    isEstimating,
    isCreatingPedido: createPedidoMutation.isPending,
    runPreview,
    handleVarianteChange,
    handleConfirmPedido,
    canConfirm: Boolean(file && preview && blockers.length === 0),
  }
}
