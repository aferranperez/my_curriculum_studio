export type Locale = 'en' | 'es'

const messages = {
  en: {
    nav: {
      home: 'home',
      blog: 'blog',
      cv: 'cv',
      contact: 'contact',
      search: 'Search',
      searchTitle: 'Quick search (/)',
      primaryAria: 'Primary navigation',
      switchLanguage: 'Switch language',
    },
    footer: {
      role: 'Cloud Infrastructure & DevOps',
      location: 'Lisbon, PT',
      email: 'email',
    },
    palette: {
      placeholder: 'Jump to page or search engineering notes...',
      noMatches: 'No matches for',
      articleFallback: 'Article',
      pages: {
        home: { label: '01. Home', sub: 'Overview & hybrid architecture' },
        blog: { label: '02. Blog & Runbooks', sub: 'Articles, architecture notes & TILs' },
        cv: { label: '03. Curriculum Vitae', sub: 'Experience, technical stack & education' },
        contact: { label: '04. Contact', sub: 'alejandroferran@proton.me' },
      },
    },
    home: {
      readBlog: 'read_blog() →',
      openCv: 'open_cv',
      domainsHeading: 'Documenting & Building Across',
      recentHeading: 'Recent Engineering Log',
      viewAll: 'view all',
      defaultReadTime: '4 min',
    },
    topology: {
      interactive: 'interactive',
      hint: 'hover or click a node',
      ariaLabel: 'Interactive Hybrid Cloud Architecture Diagram',
      tfRole: 'Cloud Infrastructure & DevOps Engineer',
      tfLocation: 'Lisbon, Portugal',
      tfExperience: '4+ years',
      cliCurrent: 'Newhotel Software (Cloud & Automation)',
      cliBackground: 'B.Sc. Telecom & Electronics Eng. (CUJAE)',
      cliLanguages: 'Spanish (Native), English (B1), Portuguese (B1)',
      cliPrinciple: '"If a task repeats, automate it."',
      nodes: {
        edge: {
          title: 'Edge & Ingress',
          flow: 'HTTPS / Geo-filter → Azure',
          detail: 'Cloudflare Workers geo-filtering, Azure Front Door, Application Gateway, TLS termination & firewall rules.',
        },
        azure: {
          title: 'Microsoft Azure (Terraform)',
          flow: 'Edge ↔ Azure ↔ On-Prem',
          detail: 'Production VMs, App Services, ACR, APIM, NSGs, Key Vault, Service Bus & Blob Storage brought under modular Terraform baselines.',
        },
        cicd: {
          title: 'CI/CD & Infrastructure as Code',
          flow: 'YAML Pipeline → Azure',
          detail: 'Azure DevOps YAML pipelines with GitHub triggers, self-hosted agent pools, SonarQube quality gates & Terraform state import.',
        },
        onprem: {
          title: 'On-Premises Hyper-V & Linux',
          flow: 'Azure ↔ Hyper-V → Metrics',
          detail: 'Hyper-V clusters, Linux VMs with Docker, Nginx & Caddy reverse proxies, hardened networking & Oracle DB workloads.',
        },
        obs: {
          title: 'Observability & Alerting',
          flow: 'Scrape → Dashboards & Alerts',
          detail: 'Prometheus scraping Oracle DB & container metrics across hybrid nodes, with centralized Grafana dashboards and alerting.',
        },
      },
    },
    blog: {
      searchPlaceholder: 'grep articles (e.g. cloudflare, telegram, terraform, python)...',
      all: 'all',
      allType: 'All',
      noResults: '0 results found.',
      resetFilters: 'reset_filters()',
      readSuffix: 'read',
      backToBlog: '← cd /blog',
      onThisPage: 'On this page',
      previous: '← previous',
      next: 'next →',
      notFoundTitle: 'Article not found',
      paginationAria: 'Article pagination',
    },
    cv: {
      eyebrow: '03 / Curriculum Vitae',
      downloadPdf: '↓ download_cv.pdf',
      summary: '# Summary',
      skills: '# Technical Stack',
      experience: '# Experience',
      education: '# Education',
      languages: '# Languages',
    },
    contact: {
      eyebrow: '04 / Contact',
      email: 'email',
      location: 'location',
      form: {
        name: 'name',
        namePlaceholder: 'Your name',
        email: 'email',
        emailPlaceholder: 'you@company.com',
        message: 'message',
        messagePlaceholder: 'Tell me about the project or role...',
        sending: 'sending...',
        submit: 'send_message()',
        success: '200 OK — Message sent successfully.',
        fallbackError: 'Failed to send message. Please email alejandroferran@proton.me directly.',
      },
    },
    page: {
      empty: 'No content found for this page.',
      notFoundTitle: 'Page not found',
      backHome: '← cd /',
    },
  },
  es: {
    nav: {
      home: 'inicio',
      blog: 'blog',
      cv: 'cv',
      contact: 'contacto',
      search: 'Buscar',
      searchTitle: 'Búsqueda rápida (/)',
      primaryAria: 'Navegación principal',
      switchLanguage: 'Cambiar idioma',
    },
    footer: {
      role: 'Infraestructura Cloud & DevOps',
      location: 'Lisboa, PT',
      email: 'email',
    },
    palette: {
      placeholder: 'Ir a una página o buscar artículos técnicos...',
      noMatches: 'Sin resultados para',
      articleFallback: 'Artículo',
      pages: {
        home: { label: '01. Inicio', sub: 'Resumen y arquitectura híbrida' },
        blog: { label: '02. Blog y Notas', sub: 'Artículos, arquitectura y TILs' },
        cv: { label: '03. Currículum Vitae', sub: 'Experiencia, stack técnico y formación' },
        contact: { label: '04. Contacto', sub: 'alejandroferran@proton.me' },
      },
    },
    home: {
      readBlog: 'leer_blog() →',
      openCv: 'abrir_cv',
      domainsHeading: 'Documentando y Construyendo en',
      recentHeading: 'Bitácora de Ingeniería Reciente',
      viewAll: 'ver todo',
      defaultReadTime: '4 min',
    },
    topology: {
      interactive: 'interactivo',
      hint: 'pasa el cursor o haz clic en un nodo',
      ariaLabel: 'Diagrama Interactivo de Arquitectura Cloud Híbrida',
      tfRole: 'Ingeniero de Infraestructura Cloud & DevOps',
      tfLocation: 'Lisboa, Portugal',
      tfExperience: '4+ años',
      cliCurrent: 'Newhotel Software (Cloud & Automatización)',
      cliBackground: 'Ing. en Telecomunicaciones y Electrónica (CUJAE)',
      cliLanguages: 'Español (Nativo), Inglés (B1), Portugués (B1)',
      cliPrinciple: '"Si una tarea se repite, automatízala."',
      nodes: {
        edge: {
          title: 'Edge & Ingress',
          flow: 'HTTPS / Geo-filtro → Azure',
          detail: 'Geo-filtrado con Cloudflare Workers, Azure Front Door, Application Gateway, terminación TLS y reglas de firewall.',
        },
        azure: {
          title: 'Microsoft Azure (Terraform)',
          flow: 'Edge ↔ Azure ↔ On-Prem',
          detail: 'VMs de producción, App Services, ACR, APIM, NSGs, Key Vault, Service Bus y Blob Storage bajo módulos de Terraform.',
        },
        cicd: {
          title: 'CI/CD e Infraestructura como Código',
          flow: 'Pipeline YAML → Azure',
          detail: 'Pipelines YAML en Azure DevOps con triggers de GitHub, pools autoalojados, quality gates en SonarQube e importación de estado Terraform.',
        },
        onprem: {
          title: 'On-Premises Hyper-V y Linux',
          flow: 'Azure ↔ Hyper-V → Métricas',
          detail: 'Clústeres Hyper-V, VMs Linux con Docker, proxies inversos Nginx y Caddy, redes endurecidas y cargas Oracle DB.',
        },
        obs: {
          title: 'Observabilidad y Alertas',
          flow: 'Scrape → Dashboards y Alertas',
          detail: 'Prometheus recolectando métricas de Oracle DB y contenedores en nodos híbridos, con dashboards y alertas centralizadas en Grafana.',
        },
      },
    },
    blog: {
      searchPlaceholder: 'grep artículos (ej. cloudflare, telegram, terraform, python)...',
      all: 'todos',
      allType: 'Todos',
      noResults: '0 resultados encontrados.',
      resetFilters: 'reset_filters()',
      readSuffix: 'de lectura',
      backToBlog: '← cd /blog',
      onThisPage: 'En esta página',
      previous: '← anterior',
      next: 'siguiente →',
      notFoundTitle: 'Artículo no encontrado',
      paginationAria: 'Paginación de artículos',
    },
    cv: {
      eyebrow: '03 / Currículum Vitae',
      downloadPdf: '↓ descargar_cv.pdf',
      summary: '# Resumen',
      skills: '# Stack Técnico',
      experience: '# Experiencia',
      education: '# Formación',
      languages: '# Idiomas',
    },
    contact: {
      eyebrow: '04 / Contacto',
      email: 'email',
      location: 'ubicación',
      form: {
        name: 'nombre',
        namePlaceholder: 'Tu nombre',
        email: 'email',
        emailPlaceholder: 'tu@empresa.com',
        message: 'mensaje',
        messagePlaceholder: 'Cuéntame sobre el proyecto o rol...',
        sending: 'enviando...',
        submit: 'enviar_mensaje()',
        success: '200 OK — Mensaje enviado correctamente.',
        fallbackError: 'No se pudo enviar el mensaje. Escribe directamente a alejandroferran@proton.me.',
      },
    },
    page: {
      empty: 'No se encontró contenido para esta página.',
      notFoundTitle: 'Página no encontrada',
      backHome: '← cd /',
    },
  },
} as const

export function canonicalBlogPath(path: string): string {
  return path.replace(/^\/es(?=\/blog(?:\/|$))/, '')
}

export function useLocale() {
  const cookie = useCookie<Locale>('site_locale', {
    default: () => 'en',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    secure: !import.meta.dev,
  })

  const route = useRoute()

  const locale = computed<Locale>({
    get: () => (cookie.value === 'es' ? 'es' : 'en'),
    set: (val: Locale) => {
      cookie.value = val === 'es' ? 'es' : 'en'
    },
  })

  // Allow direct shareable links like ?lang=es or ?lang=en
  const queryLang = route.query.lang
  if (queryLang === 'es' || queryLang === 'en') {
    if (cookie.value !== queryLang) {
      cookie.value = queryLang
    }
  }

  const setLocale = (next: Locale) => {
    locale.value = next
  }

  const toggleLocale = () => {
    locale.value = locale.value === 'en' ? 'es' : 'en'
  }

  const t = computed(() => messages[locale.value])

  return {
    locale,
    setLocale,
    toggleLocale,
    t,
  }
}

export async function fetchLocalizedBlogPosts(
  locale: Locale,
  fields: string[] = ['_path', 'title', 'description', 'date', 'type', 'readingTime', 'tags']
) {
  const [enPosts, esPosts] = await Promise.all([
    queryContent('/blog')
      .where({ _path: { $ne: '/blog' } })
      .only(fields)
      .sort({ date: -1 })
      .find()
      .catch(() => []),
    queryContent('/es/blog')
      .where({ _path: { $ne: '/es/blog' } })
      .only(fields)
      .sort({ date: -1 })
      .find()
      .catch(() => []),
  ])

  const primary = locale === 'es' ? esPosts : enPosts
  const fallback = locale === 'es' ? enPosts : esPosts

  const merged = new Map<string, any>()

  for (const post of primary) {
    if (!post?._path) continue
    const canonical = canonicalBlogPath(post._path)
    if (!canonical.startsWith('/blog/')) continue
    merged.set(canonical, { ...post, _path: canonical })
  }

  for (const post of fallback) {
    if (!post?._path) continue
    const canonical = canonicalBlogPath(post._path)
    if (!canonical.startsWith('/blog/')) continue
    if (!merged.has(canonical)) {
      merged.set(canonical, { ...post, _path: canonical })
    }
  }

  return Array.from(merged.values()).sort((a, b) =>
    String(b.date || '').localeCompare(String(a.date || ''))
  )
}
