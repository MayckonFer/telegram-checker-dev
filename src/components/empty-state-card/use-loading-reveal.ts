import { useCallback, useEffect, useState } from 'react'

/**
 * Mantém o estado de loading visível até a progress bar chegar a 100%,
 * mesmo quando a request termina rápido.
 */
export function useLoadingReveal(isLoading: boolean) {
  const [showLoading, setShowLoading] = useState(isLoading)

  useEffect(() => {
    if (isLoading) {
      setShowLoading(true)
    }
  }, [isLoading])

  const completeLoading = useCallback(() => {
    setShowLoading(false)
  }, [])

  const shouldFinalize = showLoading && !isLoading

  return {
    showLoading,
    shouldFinalize,
    completeLoading,
  }
}
