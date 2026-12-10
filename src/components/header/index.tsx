import { useCallback, useState } from 'react'
import { ArrowDown, Bell, Coins, Headset, LayoutDashboard, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'

import { AnimatedCreditValue } from '@/components/animated-credit-value'
import { BrandLogo } from '@/components/brand-logo'
import { Badge } from '@/components/ui/badge'
import { HoverCard } from '@/components/hover-card'
import { ApiHeaderLink } from '@/components/header/components/api-link'
import { CheckerHeaderLink } from '@/components/header/components/checker-link'
import { Menu } from '@/components/header/components/menu'
import { LinksHeader } from '@/components/header/components/links'
import { useCreditsController } from '@/page/app/credits/controller'
import { cn } from '@/lib/utils'

import { Button } from '../ui/button'

export function Header() {
  const { credits, isLoadingCredits } = useCreditsController()
  const balance = Number(credits.credits)
  const [isSpending, setIsSpending] = useState(false)
  const handleSpendingChange = useCallback((spending: boolean) => {
    setIsSpending(spending)
  }, [])

  return (
    <>
      <header className="shrink-0 rounded-none border-b border-border bg-background py-1.5 text-headerbar-foreground shadow-md fixed w-full z-50 dark:border-white/10">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex shrink-0 items-center">
              <BrandLogo />
            </Link>

            <nav>
              <ul className="flex items-center gap-4">
                <li>
                  <LinksHeader nameLink="Dashboard" route="/" icon={LayoutDashboard} />
                </li>
                <li>
                  <CheckerHeaderLink />
                </li>
                <li>
                  <ApiHeaderLink />
                </li>
              </ul>
            </nav>
            <div className="flex min-w-0 shrink-0 items-center gap-4">
              <Badge
                variant="outline"
                className={cn(
                  'h-5 shrink-0 gap-1 whitespace-nowrap border-primary/50 bg-primary/15 px-1.5 py-0 text-xs font-light leading-none text-headerbar-foreground transition-colors',
                  isSpending &&
                    'border-red-500/60 bg-red-500/15 text-red-600 dark:border-red-400/70 dark:bg-red-500/20 dark:text-red-400',
                )}
                asChild
              >
                <Link to="/credits" aria-label="Ver créditos">
                  {isSpending ? (
                    <ArrowDown
                      className="size-3 shrink-0 animate-credit-spend-arrow text-red-600 dark:text-red-400"
                      strokeWidth={2.5}
                      aria-hidden
                    />
                  ) : (
                    <Coins
                      className="size-3 shrink-0 text-yellow-500"
                      strokeWidth={2}
                      aria-hidden
                    />
                  )}
                  {isLoadingCredits ? (
                    <Loader2 className="size-3 animate-spin" aria-hidden />
                  ) : (
                    <AnimatedCreditValue
                      value={balance}
                      className="text-inherit"
                      showDelta={false}
                      onSpendingChange={handleSpendingChange}
                    />
                  )}
                </Link>
              </Badge>
              <Menu />
              <HoverCard content="Notificações" side="bottom" closeDelay={0.5} openDelay={0.5}>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Notificações"
                  className="text-headerbar-muted hover:bg-primary/10 hover:text-primary"
                >
                  <Bell />
                </Button>
              </HoverCard>
              <HoverCard content="Suporte" side="bottom" closeDelay={0.5} openDelay={0.5}>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Suporte"
                  className="text-headerbar-muted hover:bg-primary/10 hover:text-primary"
                >
                  <Headset />
                </Button>
              </HoverCard>
            </div>
          </div>
        </div>
      </header>
    </>
  )
}
