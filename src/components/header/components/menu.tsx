import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  CreditCard,
  Landmark,
  LogOut,
  Settings,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { ModeToggle } from '@/components/mode-toggle'
import { HoverCard } from '@/components/hover-card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/auth-provider'
import { isAdminRole } from '@/enums/user-role.enum'
import { cn } from '@/lib/utils'

const menuItemClassName =
  'flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-sm font-medium transition-colors hover:bg-primary/10 hover:text-primary focus:bg-primary/10 focus:text-primary focus:**:!text-primary data-[highlighted]:bg-primary/10 data-[highlighted]:text-primary data-[highlighted]:**:!text-primary'

const menuItemActiveClassName = 'bg-primary/15 text-primary **:!text-primary'

export function Menu() {
  const location = useLocation()
  const navigate = useNavigate()
  const { signOut, user } = useAuth()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const userName = user?.name ?? 'Usuário'
  const userEmail = user?.email ?? ''
  const isAdmin = isAdminRole(user?.role)

  function isActive(href: string) {
    return location.pathname === href || location.pathname.startsWith(`${href}/`)
  }

  function handleSignOut() {
    if (isSigningOut) return

    setIsSigningOut(true)
    toast.message('Saindo...', { duration: 3000 })

    window.setTimeout(() => {
      signOut()
      navigate('/', { replace: true })
      setIsSigningOut(false)
    }, 3000)
  }

  return (
    <>
      <DropdownMenu>
        <HoverCard content="Configurações" side="bottom" closeDelay={0.5} openDelay={0.5}>
          <DropdownMenuTrigger asChild>
            <div className="group flex max-h-11 w-56 cursor-pointer items-center justify-between gap-2 rounded-md p-2.5 transition-colors duration-200 hover:bg-primary/10">
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-0 overflow-hidden leading-tight">
                <p className="truncate text-sm text-headerbar-foreground transition-colors duration-200 group-hover:text-primary">
                  {userName}
                </p>
                <small className="block truncate text-xs text-headerbar-muted transition-colors duration-200 group-hover:text-primary">
                  {userEmail}
                </small>
              </div>
              <Settings
                size={16}
                className="shrink-0 text-headerbar-muted transition-colors duration-200 group-hover:text-primary"
              />
            </div>
          </DropdownMenuTrigger>
        </HoverCard>
        <DropdownMenuContent>
          <DropdownMenuGroup asChild>
            <div className="p-1">
              <DropdownMenuLabel className="text-md p-0">{userName}</DropdownMenuLabel>
              <DropdownMenuLabel className="p-0">{userEmail}</DropdownMenuLabel>
            </div>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            {isAdmin ? (
              <DropdownMenuItem asChild>
                <Link
                  to="/users"
                  className={cn(menuItemClassName, isActive('/users') && menuItemActiveClassName)}
                >
                  <Users size={16} />
                  <p>Usuários</p>
                </Link>
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem asChild>
              <Link
                to="/credits"
                className={cn(menuItemClassName, isActive('/credits') && menuItemActiveClassName)}
              >
                <CreditCard size={16} />
                <p>Meus créditos</p>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link
                to="/statement"
                className={cn(
                  menuItemClassName,
                  isActive('/statement') && menuItemActiveClassName,
                )}
              >
                <Landmark size={16} />
                <p>Meu extrato</p>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />

            <div className="flex items-center justify-between gap-2 p-1">
              <p className="text-md">Tema</p>
              <ModeToggle />
            </div>

            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Button
                variant="destructive"
                className="flex w-full items-center gap-2"
                disabled={isSigningOut}
                onClick={handleSignOut}
              >
                <LogOut size={16} />
                <p>Sair</p>
              </Button>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
