import { useLocation } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'

import { useHeaderController } from '../controller'

interface HeaderLinksProps {
  route: string
  nameLink: string
  icon: LucideIcon
}

export function LinksHeader({ nameLink, route, icon: Icon }: HeaderLinksProps) {
  const { route: routePage } = useHeaderController()
  const { handlePage } = routePage
  const location = useLocation()
  const isActive =
    route === '/'
      ? location.pathname === '/'
      : location.pathname === route || location.pathname.startsWith(`${route}/`)

  function handleActions() {
    handlePage(route)
  }

  return (
    <button
      onClick={() => handleActions()}
      type="button"
      className="group flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-md px-2 py-1 transition-colors duration-200 hover:bg-primary/10"
    >
      <Icon
        size={16}
        className={`transition-colors duration-200 ${
          isActive
            ? 'text-primary'
            : 'text-headerbar-muted group-hover:text-primary'
        }`}
      />
      <span
        className={`
          text-md lg:text-xs font-bold whitespace-nowrap transition-colors duration-200
          ${
            isActive
              ? 'text-primary'
              : 'text-headerbar-muted group-hover:text-primary'
          }
        `}
      >
        {nameLink}
      </span>
    </button>
  )
}
