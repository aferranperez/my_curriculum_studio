import { serverQueryContent } from '#content/server'

interface SitemapEntry {
  path: string
  lastmod?: string
  changefreq: 'weekly' | 'monthly'
  priority: string
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const configuredSiteUrl = (config.public.siteUrl || '').trim()
  const requestUrl = getRequestURL(event)
  const origin = (configuredSiteUrl || requestUrl.origin).replace(/\/+$/, '')

  const [enPosts, esPosts] = await Promise.all([
    serverQueryContent(event, '/blog')
      .where({ _path: { $ne: '/blog' } })
      .only(['_path', 'date'])
      .sort({ date: -1 })
      .find()
      .catch(() => []),
    serverQueryContent(event, '/es/blog')
      .where({ _path: { $ne: '/es/blog' } })
      .only(['_path', 'date'])
      .sort({ date: -1 })
      .find()
      .catch(() => []),
  ])

  const blogMap = new Map<string, string | undefined>()
  for (const post of [...enPosts, ...esPosts]) {
    if (!post?._path) continue
    const canonical = String(post._path).replace(/^\/es(?=\/blog(?:\/|$))/, '')
    if (!canonical.startsWith('/blog/')) continue
    if (!blogMap.has(canonical)) {
      blogMap.set(canonical, typeof post.date === 'string' ? post.date : undefined)
    }
  }

  const latestBlogDate = Array.from(blogMap.values()).find(Boolean)

  const entries: SitemapEntry[] = [
    { path: '/', lastmod: latestBlogDate, changefreq: 'weekly', priority: '1.0' },
    { path: '/blog', lastmod: latestBlogDate, changefreq: 'weekly', priority: '0.9' },
    { path: '/cv', changefreq: 'monthly', priority: '0.8' },
    { path: '/contact', changefreq: 'monthly', priority: '0.7' },
    ...Array.from(blogMap.entries()).map(([path, lastmod]) => ({
      path,
      lastmod,
      changefreq: 'monthly' as const,
      priority: '0.8',
    })),
  ]

  const urlNodes = entries
    .map((entry) => {
      const enLoc = entry.path === '/' ? `${origin}/` : `${origin}${entry.path}`
      const esLoc = `${enLoc}?lang=es`

      return [
        '  <url>',
        `    <loc>${escapeXml(enLoc)}</loc>`,
        entry.lastmod ? `    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : null,
        `    <changefreq>${entry.changefreq}</changefreq>`,
        `    <priority>${entry.priority}</priority>`,
        `    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(enLoc)}" />`,
        `    <xhtml:link rel="alternate" hreflang="es" href="${escapeXml(esLoc)}" />`,
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(enLoc)}" />`,
        '  </url>',
      ]
        .filter(Boolean)
        .join('\n')
    })
    .join('\n')

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    urlNodes,
    '</urlset>',
    '',
  ].join('\n')

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(
    event,
    'Cache-Control',
    configuredSiteUrl ? 'public, max-age=3600' : 'no-store'
  )

  return xml
})
