export default defineNuxtPlugin(() => {
  const { cfWebAnalyticsToken } = useRuntimeConfig().public
  if (!cfWebAnalyticsToken) return

  // Skip manual injection if Cloudflare Automatic Setup already injected the beacon
  if (document.querySelector('script[src*="static.cloudflareinsights.com/beacon.min.js"]')) {
    return
  }

  const script = document.createElement('script')
  script.defer = true
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js'
  script.setAttribute('data-cf-beacon', JSON.stringify({ token: cfWebAnalyticsToken }))
  document.head.appendChild(script)
})
