export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  const configuredSiteUrl = (config.public.siteUrl || '').trim()
  const requestUrl = getRequestURL(event)
  const origin = (configuredSiteUrl || requestUrl.origin).replace(/\/+$/, '')

  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setHeader(
    event,
    'Cache-Control',
    configuredSiteUrl ? 'public, max-age=3600' : 'no-store'
  )

  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n')
})
