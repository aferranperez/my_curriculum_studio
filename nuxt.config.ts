// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      title: 'Alejandro Ferrán — Cloud Infrastructure & DevOps Engineer',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1' },
        { name: 'description', content: 'Cloud Infrastructure & DevOps Engineer in Lisbon. Hybrid Azure & Hyper-V architecture, Terraform, Azure DevOps CI/CD, Linux, Python automation, and technical blog.' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap' }
      ]
    }
  },

  devtools: { enabled: true },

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

  routeRules: {
    '/feed': { redirect: '/blog' },
    '/about': { redirect: '/cv' },
  },

  compatibilityDate: '2024-12-27'
})