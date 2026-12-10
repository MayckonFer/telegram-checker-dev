import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

import { useAuth } from '@/context/auth-provider'
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_SEO,
  SITE_NAME,
  SITE_URL,
  buildDocumentTitle,
  getPageSeo,
} from '@/seo/page-seo'

function upsertMeta(selector: string, attributes: Record<string, string>) {
  let element = document.head.querySelector(selector)

  if (!element) {
    element = document.createElement('meta')
    document.head.appendChild(element)
  }

  Object.entries(attributes).forEach(([key, value]) => {
    element?.setAttribute(key, value)
  })
}

function upsertLink(rel: string, href: string) {
  let element = document.head.querySelector(`link[rel="${rel}"]`)

  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', rel)
    document.head.appendChild(element)
  }

  element.setAttribute('href', href)
}

export function PageSeo() {
  const { pathname } = useLocation()
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    const seo = getPageSeo(pathname, { isAuthenticated })
    const title = buildDocumentTitle(seo.title)
    const description = seo.description || DEFAULT_SEO.description
    const canonical = `${SITE_URL}${pathname === '/' ? '' : pathname}`

    document.title = title

    upsertMeta('meta[name="description"]', {
      name: 'description',
      content: description,
    })
    upsertMeta('meta[property="og:title"]', {
      property: 'og:title',
      content: title,
    })
    upsertMeta('meta[property="og:description"]', {
      property: 'og:description',
      content: description,
    })
    upsertMeta('meta[property="og:url"]', {
      property: 'og:url',
      content: canonical,
    })
    upsertMeta('meta[property="og:type"]', {
      property: 'og:type',
      content: 'website',
    })
    upsertMeta('meta[property="og:site_name"]', {
      property: 'og:site_name',
      content: SITE_NAME,
    })
    upsertMeta('meta[property="og:locale"]', {
      property: 'og:locale',
      content: 'pt_BR',
    })
    upsertMeta('meta[property="og:image"]', {
      property: 'og:image',
      content: DEFAULT_OG_IMAGE,
    })
    upsertMeta('meta[name="twitter:card"]', {
      name: 'twitter:card',
      content: 'summary_large_image',
    })
    upsertMeta('meta[name="twitter:title"]', {
      name: 'twitter:title',
      content: title,
    })
    upsertMeta('meta[name="twitter:description"]', {
      name: 'twitter:description',
      content: description,
    })
    upsertMeta('meta[name="twitter:image"]', {
      name: 'twitter:image',
      content: DEFAULT_OG_IMAGE,
    })
    upsertLink('canonical', canonical)
  }, [isAuthenticated, pathname])

  return null
}
