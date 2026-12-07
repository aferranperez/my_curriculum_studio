export default defineEventHandler((event) => {
  const requestUrl = getRequestURL(event)
  const hostname = requestUrl.hostname.toLowerCase()

  // Permanently redirect www alias to the canonical apex domain
  if (hostname === 'www.alejandroferran.dev') {
    const target = `https://alejandroferran.dev${requestUrl.pathname}${requestUrl.search}`
    return sendRedirect(event, target, 301)
  }

  // Prevent search engines from indexing preview or workers.dev deployments
  if (
    hostname.endsWith('.preview.alejandroferran.dev') ||
    hostname === 'preview.alejandroferran.dev' ||
    hostname.endsWith('.workers.dev')
  ) {
    setHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
  }
})
