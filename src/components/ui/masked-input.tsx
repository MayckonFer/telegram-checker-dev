import { IMaskInput } from 'react-imask'

import { cn } from '@/lib/utils'

type MaskedInputProps = {
  mask: string
  value: string
  onAccept: (value: string) => void
  id?: string
  placeholder?: string
  className?: string
  disabled?: boolean
}

export function MaskedInput({
  mask,
  value,
  onAccept,
  className,
  disabled,
  ...props
}: MaskedInputProps) {
  return (
    <IMaskInput
      mask={mask}
      value={value}
      disabled={disabled}
      onAccept={(maskedValue) => onAccept(String(maskedValue))}
      className={cn(
        'h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30',
        className,
      )}
      {...props}
    />
  )
}
