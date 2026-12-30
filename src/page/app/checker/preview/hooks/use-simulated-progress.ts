import { useEffect, useRef, useState } from 'react'

type UseSimulatedProgressOptions = {
  active: boolean
  /** Teto enquanto a operação real ainda não terminou */
  ceiling?: number
  intervalMs?: number
  startAt?: number
}

/**
 * Progresso visual enquanto uma request única (sem % real) está em andamento.
 * Sobe até `ceiling` e só completa quando `active` vira false (quem consome pode
 * mostrar 100% no unmount ou manter o valor).
 */
export function useSimulatedProgress({
  active,
  ceiling = 92,
  intervalMs = 120,
  startAt = 6,
}: UseSimulatedProgressOptions) {
  const [progress, setProgress] = useState(0)
  const progressRef = useRef(0)

  useEffect(() => {
    if (!active) {
      progressRef.current = 0
      setProgress(0)
      return
    }

    progressRef.current = startAt
    setProgress(startAt)

    const timerId = window.setInterval(() => {
      const current = progressRef.current
      if (current >= ceiling) return

      const remaining = ceiling + 2 - current
      const step = Math.max(0.35, remaining * 0.07)
      const next = Math.min(ceiling, Number((current + step).toFixed(1)))
      progressRef.current = next
      setProgress(next)
    }, intervalMs)

    return () => {
      window.clearInterval(timerId)
    }
  }, [active, ceiling, intervalMs, startAt])

  return Math.min(100, Math.round(progress))
}

export function getAnalyzingProgressLabel(progress: number) {
  if (progress < 25) return 'Lendo arquivo…'
  if (progress < 50) return 'Normalizando números…'
  if (progress < 75) return 'Consultando cache…'
  if (progress < 92) return 'Estimando custo…'
  return 'Finalizando análise…'
}
