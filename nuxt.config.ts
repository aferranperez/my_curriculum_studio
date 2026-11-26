// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      title: 'Alejandro Ferran — Cloud Architect & Full-Stack Developer',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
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

  // Serve static images from public/ directly for Cloudflare Pages/Workers compatibility (no Node/Sharp IPX runtime)
  image: {
    provider: 'none'
  },

  routeRules: {
    '/': { redirect: '/feed' },
  },

  compatibilityDate: '2024-12-27'
})