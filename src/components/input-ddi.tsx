import 'intl-tel-input/styles'

import { lazy, Suspense, useState, type ComponentType, type InputHTMLAttributes } from 'react'

import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

/** Props do IntlTelInput (intl-tel-input não exporta tipos oficiais). */
interface IntlTelInputProps {
  initialValue?: string
  disabled?: boolean
  onChangeNumber?: (number: string | null) => void
  onChangeValidity?: (isValid: boolean) => void
  onChangeErrorCode?: (code: number | null) => void
  inputProps?: InputHTMLAttributes<HTMLInputElement>
  initOptions?: Record<string, unknown>
}

const IntlTelInput = lazy(() =>
  import('intl-tel-input/reactWithUtils').then((mod) => ({
    default: mod.default as ComponentType<IntlTelInputProps>,
  })),
)

export interface InputDDIProps {
  /** Valor inicial (não controlado após mount) */
  initialValue?: string
  /** Callback com o número em E.164 quando válido */
  onChangeNumber?: (number: string | null) => void
  /** Callback com a validade do número */
  onChangeValidity?: (isValid: boolean) => void
  /** Callback com o código de erro de validação */
  onChangeErrorCode?: (code: number | null) => void
  /** Props adicionais do input (id, className, placeholder, required, etc.) */
  inputProps?: InputHTMLAttributes<HTMLInputElement>
  /** Desabilitado */
  disabled?: boolean
}

const CONTAINER_CLASS = cn(
  'flex h-8 w-[15.5rem] items-center rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow] outline-none',
  'focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50',
)

const INPUT_CLASS = cn(
  'min-w-0 flex-1 border-0 bg-transparent py-1.5 pr-2.5 pl-1.5 text-sm outline-none tabular-nums',
  'placeholder:text-muted-foreground file:text-foreground selection:bg-primary selection:text-primary-foreground',
  'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
)

export function InputDDI({
  initialValue = '',
  onChangeNumber,
  onChangeValidity,
  onChangeErrorCode,
  inputProps,
  disabled = false,
}: InputDDIProps) {
  const [errorCode, setErrorCode] = useState<number | null>(null)
  const [isValid, setIsValid] = useState(false)
  const [hasFocused, setHasFocused] = useState(false)

  const handleChangeNumber = (number: string | null) => {
    onChangeNumber?.(number)
  }

  const handleChangeValidity = (valid: boolean) => {
    setIsValid(valid)
    onChangeValidity?.(valid)
  }

  const handleChangeErrorCode = (code: number | null) => {
    setErrorCode(code)
    onChangeErrorCode?.(code)
  }

  const isInvalid = !isValid && errorCode != null

  return (
    <div
      className="input-ddi-wrapper w-[15.5rem] flex flex-col"
      aria-invalid={isInvalid && hasFocused}
    >
      <Suspense fallback={<Skeleton className="h-8 w-[15.5rem] rounded-md" aria-hidden />}>
        <IntlTelInput
          initialValue={initialValue}
          disabled={disabled}
          onChangeNumber={handleChangeNumber}
          onChangeValidity={handleChangeValidity}
          onChangeErrorCode={handleChangeErrorCode}
          inputProps={{
            inputMode: 'tel',
            autoComplete: 'tel',
            'aria-invalid': isInvalid && hasFocused,
            ...inputProps,
            className: cn(INPUT_CLASS, inputProps?.className),
            onFocus: (event) => {
              setHasFocused(true)
              inputProps?.onFocus?.(event)
            },
          }}
          initOptions={{
            initialCountry: 'br',
            containerClass: CONTAINER_CLASS,
            strictMode: true,
            allowedNumberTypes: ['MOBILE'],
            placeholderNumberType: 'MOBILE',
            formatAsYouType: true,
            formatOnDisplay: true,
            nationalMode: true,
            autoPlaceholder: 'polite',
            // Lista de países mais larga que o input compacto
            useFullscreenPopup: false,
          }}
        />
      </Suspense>
    </div>
  )
}

export default InputDDI
