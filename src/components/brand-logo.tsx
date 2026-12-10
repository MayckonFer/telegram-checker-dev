import { cn } from "@/lib/utils"

type BrandLogoProps = {
  className?: string
  alt?: string
  /** Só o ícone, sem o nome. */
  markOnly?: boolean
}

export function BrandLogo({
  className,
  alt = "Telegram Checker",
  markOnly = false,
}: BrandLogoProps) {
  return (
    <span
      role="img"
      aria-label={alt}
      className={cn("inline-flex items-center gap-2 text-foreground", className)}
    >
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-[0.625rem] bg-[#229ED9] text-[0.7rem] font-extrabold tracking-tight text-white"
      >
        TG
      </span>
      {markOnly ? null : (
        <span className="text-lg font-bold tracking-tight whitespace-nowrap">
          Telegram Checker
        </span>
      )}
    </span>
  )
}
