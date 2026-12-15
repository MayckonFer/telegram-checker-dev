import { useRoutes } from "react-router-dom"

import { PageSeo } from "@/components/page-seo"
import { useAuth } from "@/context/auth-provider"

import { appRoutes } from "./app.routes"
import { authRoutes } from "./auth.routes"

export function AppRoutes() {
  const { isAuthenticated } = useAuth()
  const element = useRoutes(isAuthenticated ? appRoutes : authRoutes)

  return (
    <>
      <PageSeo />
      {element}
    </>
  )
}

export { AppRoutes as Routes }
