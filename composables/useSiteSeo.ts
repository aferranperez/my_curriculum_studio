export interface SiteSeoInput {
  title: MaybeRefOrGetter<string>
  description: MaybeRefOrGetter<string>
  path: MaybeRefOrGetter<string>
  type?: MaybeRefOrGetter<'website' | 'article'>
  image?: MaybeRefOrGetter<string | undefined>
  publishedTime?: MaybeRefOrGetter<string | undefined>
  tags?: MaybeRefOrGetter<string[] | undefined>
  noindex?: MaybeRefOrGetter<boolean>
}

export function useSiteOrigin() {
  const config = useRuntimeConfig()
  const requestUrl = useRequestURL()

  return computed(() => {
    const configured = (config.public.siteUrl || '').trim().replace(/\/+$/, '')
    if (configured) return configured
    return requestUrl.origin.replace(/\/+$/, '')
  })
}

export function useSiteSeo(input: SiteSeoInput) {
  const origin = useSiteOrigin()
  const { locale } = useLocale()

  const canonicalPath = computed(() => {
    const raw = toValue(input.path) || '/'
    const stripped = raw.replace(/^\/es(?=\/|$)/, '') || '/'
    return stripped === '/' ? '/' : stripped.replace(/\/+$/, '')
  })

  const enUrl = computed(() =>
    canonicalPath.value === '/' ? `${origin.value}/` : `${origin.value}${canonicalPath.value}`
  )

  const esUrl = computed(() => `${enUrl.value}?lang=es`)

  const canonicalUrl = computed(() => (locale.value === 'es' ? esUrl.value : enUrl.value))

  const imageUrl = computed(() => {
    const img = toValue(input.image)
    if (!img) return `${origin.value}/og-default.png`
    if (img.startsWith('http://') || img.startsWith('https://')) return img
    return `${origin.value}${img.startsWith('/') ? img : `/${img}`}`
  })

  const resolvedTitle = computed(
    () => toValue(input.title) || 'Alejandro Ferrán — Cloud Infrastructure & DevOps Engineer'
  )
  const resolvedDescription = computed(
    () =>
      toValue(input.description) ||
      'Cloud Infrastructure & DevOps Engineer in Lisbon. Hybrid Azure & Hyper-V architecture, Terraform, Azure DevOps CI/CD, Cloudflare, Linux, and Python automation.'
  )
  const resolvedType = computed(() => toValue(input.type) || 'website')
  const isNoindex = computed(() => Boolean(toValue(input.noindex)))

  useSeoMeta({
    title: resolvedTitle,
    description: resolvedDescription,
    robots: () => (isNoindex.value ? 'noindex, nofollow' : 'index, follow'),
    ogType: resolvedType,
    ogSiteName: 'Alejandro Ferrán',
    ogTitle: resolvedTitle,
    ogDescription: resolvedDescription,
    ogUrl: canonicalUrl,
    ogImage: imageUrl,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogLocale: () => (locale.value === 'es' ? 'es_ES' : 'en_US'),
    ogLocaleAlternate: () => (locale.value === 'es' ? ['en_US'] : ['es_ES']),
    articlePublishedTime: () => (resolvedType.value === 'article' ? toValue(input.publishedTime) : undefined),
    articleAuthor: () => (resolvedType.value === 'article' ? ['Alejandro J. Ferrán Pérez'] : undefined),
    articleTag: () => (resolvedType.value === 'article' ? toValue(input.tags) : undefined),
    twitterCard: 'summary_large_image',
    twitterTitle: resolvedTitle,
    twitterDescription: resolvedDescription,
    twitterImage: imageUrl,
  })

  const jsonLd = computed(() => {
    if (isNoindex.value) return []

    const personSchema = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Alejandro J. Ferrán Pérez',
      alternateName: 'Alejandro Ferrán',
      url: `${origin.value}/`,
      image: `${origin.value}/profile_image.jpg`,
      jobTitle:
        locale.value === 'es'
          ? 'Ingeniero de Infraestructura Cloud & DevOps'
          : 'Cloud Infrastructure & DevOps Engineer',
      email: 'mailto:alejandroferran@proton.me',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Lisbon',
        addressCountry: 'PT',
      },
      sameAs: [
        'https://github.com/aferranperez',
        'https://linkedin.com/in/alejandro-ferran',
      ],
      knowsAbout: [
        'Microsoft Azure',
        'Terraform',
        'Cloudflare Workers',
        'Cloudflare Pages',
        'Azure DevOps',
        'Linux',
        'Python',
        'Hyper-V',
        'Docker',
        'Prometheus',
        'Grafana',
      ],
    }

    if (resolvedType.value === 'article') {
      const articleSchema = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: resolvedTitle.value,
        description: resolvedDescription.value,
        datePublished: toValue(input.publishedTime) || undefined,
        inLanguage: locale.value,
        image: imageUrl.value,
        url: canonicalUrl.value,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl.value,
        },
        author: {
          '@type': 'Person',
          name: 'Alejandro J. Ferrán Pérez',
          url: `${origin.value}/`,
        },
        publisher: {
          '@type': 'Person',
          name: 'Alejandro J. Ferrán Pérez',
          url: `${origin.value}/`,
        },
        keywords: (toValue(input.tags) || []).join(', ') || undefined,
      }

      const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: locale.value === 'es' ? 'Inicio' : 'Home',
            item: `${origin.value}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Blog',
            item: `${origin.value}/blog`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: resolvedTitle.value,
            item: canonicalUrl.value,
          },
        ],
      }

      return [articleSchema, breadcrumbSchema]
    }

    const websiteSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Alejandro Ferrán',
      url: `${origin.value}/`,
      inLanguage: ['en', 'es'],
      author: {
        '@type': 'Person',
        name: 'Alejandro J. Ferrán Pérez',
      },
    }

    return [websiteSchema, personSchema]
  })

  const serializeJsonLd = (schema: unknown) =>
    JSON.stringify(schema)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029')

  useHead(() => ({
    link: isNoindex.value
      ? []
      : [
          { rel: 'canonical', href: canonicalUrl.value },
          { rel: 'alternate', hreflang: 'en', href: enUrl.value },
          { rel: 'alternate', hreflang: 'es', href: esUrl.value },
          { rel: 'alternate', hreflang: 'x-default', href: enUrl.value },
        ],
    script: jsonLd.value.map((schema, idx) => ({
      key: `ld-json-${idx}`,
      type: 'application/ld+json',
      innerHTML: serializeJsonLd(schema),
    })),
  }))
}
