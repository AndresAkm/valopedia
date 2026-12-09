import { useEffect } from 'react'

type RouteMeta = {
  title: string
  description: string
}

const ROUTE_META: Record<string, RouteMeta> = {
  '': {
    title: 'Valopedia — archivo no oficial de VALORANT',
    description:
      'Archivo de campo no oficial con agentes, mapas, arsenal y rangos de VALORANT.',
  },
  tablero: {
    title: 'Tablero táctico — Valopedia',
    description:
      'Diseña, anima y comparte estrategias de VALORANT con un tablero táctico por pasos.',
  },
  meta: {
    title: 'Meta y estadísticas — Valopedia',
    description:
      'Consulta el meta actual de VALORANT: agentes, rangos y estadísticas de referencia.',
  },
}

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  )
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attribute, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function setCanonical(href: string) {
  let tag = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  )
  if (!tag) {
    tag = document.createElement('link')
    tag.setAttribute('rel', 'canonical')
    document.head.appendChild(tag)
  }
  tag.setAttribute('href', href)
}

export function useDocumentMeta(route: string) {
  useEffect(() => {
    const meta = ROUTE_META[route] ?? ROUTE_META['']
    const url = `${window.location.origin}${window.location.pathname}${
      route ? `#/${route}` : ''
    }`

    document.title = meta.title
    setMeta('name', 'description', meta.description)
    setMeta('property', 'og:title', meta.title)
    setMeta('property', 'og:description', meta.description)
    setMeta('property', 'og:url', url)
    setMeta('name', 'twitter:title', meta.title)
    setMeta('name', 'twitter:description', meta.description)
    setCanonical(url)
  }, [route])
}
