import { CIVIL } from '../content/civil'
import { inviteShareImageUrl } from './inviteShareMeta'
import { resolveSitePublicOrigin } from './siteOrigin'
import { escapeHtml } from './invitePreviewDocument'

/** Vista previa al compartir `/civil` (WhatsApp, etc.). Misma imagen OG que la invitación. */
export const CIVIL_SHARE = {
  title: `Matrimonio civil · ${CIVIL.novios.ella} y ${CIVIL.novios.el}`,
  description: `18 de diciembre de 2026 · ${CIVIL.horario} · ${CIVIL.lugar}, ${CIVIL.calle}, ${CIVIL.ciudad}`,
  imageAlt: 'Invitación matrimonio civil Vanesa y Augusto',
} as const

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  const selector = `meta[${attr}="${key}"]`
  let el = document.querySelector(selector) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

/** Refuerza OG/Twitter en runtime para `/civil`. */
export function applyCivilShareMeta(): void {
  const origin = resolveSitePublicOrigin()
  const image = inviteShareImageUrl(origin)
  const pageUrl = `${origin}/civil`

  document.title = CIVIL_SHARE.title
  upsertMeta('name', 'description', CIVIL_SHARE.description)
  upsertMeta('property', 'og:type', 'website')
  upsertMeta('property', 'og:site_name', 'Vanesa y Augusto')
  upsertMeta('property', 'og:title', CIVIL_SHARE.title)
  upsertMeta('property', 'og:description', CIVIL_SHARE.description)
  upsertMeta('property', 'og:url', pageUrl)
  upsertMeta('property', 'og:image', image)
  upsertMeta('property', 'og:image:secure_url', image)
  upsertMeta('property', 'og:image:alt', CIVIL_SHARE.imageAlt)
  upsertMeta('property', 'og:locale', 'es_AR')
  upsertMeta('name', 'twitter:card', 'summary_large_image')
  upsertMeta('name', 'twitter:title', CIVIL_SHARE.title)
  upsertMeta('name', 'twitter:description', CIVIL_SHARE.description)
  upsertMeta('name', 'twitter:image', image)
}

/** HTML mínimo para crawlers (WhatsApp, etc.) — no ejecuta la SPA. */
export function buildCivilPreviewHtml(publicOrigin?: string): string {
  const origin = (publicOrigin ?? resolveSitePublicOrigin()).replace(/\/+$/, '')
  const image = inviteShareImageUrl(origin)
  const pageUrl = `${origin}/civil`
  const title = escapeHtml(CIVIL_SHARE.title)
  const description = escapeHtml(CIVIL_SHARE.description)
  const safeImage = escapeHtml(image)
  const safePageUrl = escapeHtml(pageUrl)
  const safeImageAlt = escapeHtml(CIVIL_SHARE.imageAlt)

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="${description}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Vanesa y Augusto" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:url" content="${safePageUrl}" />
  <meta property="og:image" content="${safeImage}" />
  <meta property="og:image:secure_url" content="${safeImage}" />
  <meta property="og:image:width" content="500" />
  <meta property="og:image:height" content="383" />
  <meta property="og:image:alt" content="${safeImageAlt}" />
  <meta property="og:locale" content="es_AR" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${safeImage}" />
  <title>${title}</title>
</head>
<body><p>${title}</p></body>
</html>`
}
