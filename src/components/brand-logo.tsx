import logoDark from "@/assets/logo-telegramchecker-dark.webp"
import logoLight from "@/assets/logo-telegramchecker-light.webp"
import { cn } from "@/lib/utils"

type BrandLogoProps = {
  className?: string
  alt?: string
}

export function BrandLogo({
  className,
  alt = "Telegram Checker",
}: BrandLogoProps) {
  return (
    <span className={cn("inline-flex h-8 items-center", className)}>
      <img
        src={logoLight}
        alt={alt}
        className="h-full w-auto object-contain dark:hidden"
      />
      <img
        src={logoDark}
        alt={alt}
        className="hidden h-full w-auto object-contain dark:block"
      />
    </span>
  )
}
