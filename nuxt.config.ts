// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      title: 'Alejandro Ferrán — Cloud Infrastructure & DevOps Engineer',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Cloud Infrastructure & DevOps Engineer in Lisbon. Hybrid Azure & Hyper-V architecture, Terraform, Azure DevOps CI/CD, Linux, Python automation, and technical blog.' },
        { name: 'author', content: 'Alejandro J. Ferrán Pérez' },
        { name: 'robots', content: 'index, follow' },
        { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#0b1120', media: '(prefers-color-scheme: dark)' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap' }
      ]
    }
  },

  devtools: { enabled: process.env.NODE_ENV === 'development' },

  modules: [
    '@nuxt/content',
    '@nuxthq/studio',
    '@nuxtjs/tailwindcss',
    '@nuxt/image',
    '@nuxt/icon',
    '@vueuse/nuxt'
  ],

  content: {
    highlight: {
      theme: {
        default: 'github-light',
        dark: 'github-dark'
      },
      preload: ['bash', 'yaml', 'python', 'hcl', 'terraform', 'json', 'ts', 'js']
    }
  },

  // Serve static images from public/ directly for Cloudflare Pages/Workers compatibility (no Node/Sharp IPX runtime)
  image: {
    provider: 'none'
  },

  runtimeConfig: {
    cloudflareAccountId: process.env.NUXT_CLOUDFLARE_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID || '',
    cloudflareEmailApiToken: process.env.NUXT_CLOUDFLARE_EMAIL_API_TOKEN || process.env.CLOUDFLARE_EMAIL_API_TOKEN || '',
    contactFromEmail: process.env.NUXT_CONTACT_FROM_EMAIL || process.env.CONTACT_FROM_EMAIL || '',
    contactToEmail: process.env.NUXT_CONTACT_TO_EMAIL || process.env.CONTACT_TO_EMAIL || 'alejandroferran@proton.me',
    turnstileSecretKey: process.env.NUXT_TURNSTILE_SECRET_KEY || process.env.TURNSTILE_SECRET_KEY || '',
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || process.env.SITE_URL || '',
      turnstileSiteKey: process.env.NUXT_PUBLIC_TURNSTILE_SITE_KEY || process.env.TURNSTILE_SITE_KEY || '',
      cfWebAnalyticsToken: process.env.NUXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN || process.env.CF_WEB_ANALYTICS_TOKEN || '',
    },
  },

  routeRules: {
    '/**': {
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        'Content-Security-Policy': [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://static.cloudflareinsights.com",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com data:",
          "img-src 'self' data: https:",
          "connect-src 'self' https://challenges.cloudflare.com https://api.iconify.design https://cloudflareinsights.com",
          "frame-src https://challenges.cloudflare.com",
          "frame-ancestors 'none'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join('; '),
      },
    },
    '/api/**': {
      headers: {
        'Cache-Control': 'no-store',
      },
    },
    '/feed': { redirect: { to: '/blog', statusCode: 301 } },
    '/about': { redirect: { to: '/cv', statusCode: 301 } },
  },

  nitro: {
    preset: 'cloudflare_module',
    cloudflare: {
      deployConfig: false,
      nodeCompat: true,
    },
  },

  compatibilityDate: '2026-12-07'
})