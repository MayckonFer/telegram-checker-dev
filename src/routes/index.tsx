import { useRoutes } from 'react-router-dom'

import { PageSeo } from '@/components/page-seo'

import { appRoutes } from './app.routes'

/** UI clone: sempre rotas autenticadas (login desativado). */
export function AppRoutes() {
  const element = useRoutes(appRoutes)

  return (
    <>
      <PageSeo />
      {element}
    </>
  )
}

export { AppRoutes as Routes }
