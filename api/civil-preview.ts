import { buildCivilPreviewHtml } from '../src/lib/civilShareMeta'

export const config = {
  runtime: 'edge',
}

/** OG HTML para crawlers de `/civil` (WhatsApp, etc.). */
export default function handler(request: Request): Response {
  const { origin } = new URL(request.url)
  const html = buildCivilPreviewHtml(origin)

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  })
}
