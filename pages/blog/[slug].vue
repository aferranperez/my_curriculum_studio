<template>
  <div>
    <NuxtLink
      to="/blog"
      class="inline-flex items-center gap-1.5 text-xs font-mono text-base-content/60 hover:text-base-content mb-8 transition-colors"
    >
      {{ t.blog.backToBlog }}
    </NuxtLink>

    <div v-if="doc" class="grid grid-cols-1 lg:grid-cols-[1fr_210px] gap-10 items-start">
      <article class="min-w-0 max-w-2xl">
        <!-- Article Header -->
        <header class="space-y-4 pb-8 border-b border-base-300">
          <div class="flex flex-wrap items-center gap-2 text-xs font-mono text-base-content/55">
            <span v-if="doc.date" class="tabular-nums">{{ doc.date }}</span>
            <span v-if="doc.type">·</span>
            <span v-if="doc.type" class="text-primary font-semibold">{{ doc.type }}</span>
            <span v-if="doc.readingTime">·</span>
            <span v-if="doc.readingTime">{{ doc.readingTime }} {{ t.blog.readSuffix }}</span>
          </div>

          <h1 class="text-2xl sm:text-3xl font-bold tracking-tight leading-tight text-base-content">
            {{ doc.title }}
          </h1>

          <p v-if="doc.description" class="text-base text-base-content/70 leading-7">
            {{ doc.description }}
          </p>

          <div v-if="doc.tags?.length" class="flex flex-wrap gap-1.5">
            <NuxtLink
              v-for="tag in doc.tags"
              :key="tag"
              :to="`/blog?tag=${encodeURIComponent(tag)}`"
              class="font-mono text-xs px-2 py-0.5 rounded border border-base-300 bg-base-200 text-base-content/70 hover:border-primary hover:text-primary transition-colors"
            >
              #{{ tag }}
            </NuxtLink>
          </div>
        </header>

        <!-- Optional Cover Image -->
        <div v-if="doc.cover" class="mt-8 overflow-hidden rounded-xl border border-base-300">
          <NuxtImg
            :src="doc.cover.startsWith('/') ? doc.cover : `/${doc.cover}`"
            :alt="doc.title"
            class="w-full h-auto object-cover"
            loading="lazy"
          />
        </div>

        <!-- Markdown Body -->
        <div class="article-prose pt-8 text-sm sm:text-base leading-7 text-base-content/85">
          <ContentRenderer :key="doc._path" :value="doc" />
        </div>

        <!-- Surround Navigation -->
        <nav
          v-if="prev || next"
          class="mt-12 pt-6 border-t border-base-300 grid grid-cols-1 sm:grid-cols-2 gap-4"
          :aria-label="t.blog.paginationAria"
        >
          <div>
            <NuxtLink
              v-if="prev"
              :to="prev._path"
              class="group block space-y-1"
            >
              <span class="text-xs font-mono text-base-content/50">{{ t.blog.previous }}</span>
              <div class="text-sm font-medium text-base-content group-hover:text-primary transition-colors">
                {{ prev.title }}
              </div>
            </NuxtLink>
          </div>
          <div class="sm:text-right">
            <NuxtLink
              v-if="next"
              :to="next._path"
              class="group block space-y-1"
            >
              <span class="text-xs font-mono text-base-content/50">{{ t.blog.next }}</span>
              <div class="text-sm font-medium text-base-content group-hover:text-primary transition-colors">
                {{ next.title }}
              </div>
            </NuxtLink>
          </div>
        </nav>
      </article>

      <!-- Desktop Table of Contents -->
      <aside
        v-if="doc.body?.toc?.links?.length"
        class="hidden lg:block sticky top-24 space-y-3 border-l border-base-300 pl-4"
      >
        <div class="font-mono text-xs uppercase tracking-wider text-base-content/55 font-semibold">
          {{ t.blog.onThisPage }}
        </div>
        <ul class="space-y-2 text-xs font-mono text-base-content/65">
          <li v-for="(link, idx) in doc.body.toc.links" :key="link.id">
            <a
              :href="`#${link.id}`"
              class="hover:text-primary transition-colors block leading-5"
            >
              0{{ idx + 1 }}. {{ link.text }}
            </a>
          </li>
        </ul>
      </aside>
    </div>

    <div v-else class="py-12 space-y-3 text-center">
      <p class="font-mono text-xs text-primary uppercase tracking-widest">404</p>
      <h1 class="text-2xl font-bold">{{ t.blog.notFoundTitle }}</h1>
      <NuxtLink to="/blog" class="inline-block text-xs font-mono text-primary hover:underline">
        {{ t.blog.backToBlog }}
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { locale, t } = useLocale()

const normalizedPath = computed(() => route.path.replace(/\/+$/, ''))

const { data: doc } = await useAsyncData(
  `blog-post-${locale.value}-${normalizedPath.value}`,
  async () => {
    const primaryPath = locale.value === 'es' ? `/es${normalizedPath.value}` : normalizedPath.value
    const fallbackPath = locale.value === 'es' ? normalizedPath.value : `/es${normalizedPath.value}`

    const primaryDoc = await queryContent().where({ _path: primaryPath }).findOne().catch(() => null)
    if (primaryDoc) return primaryDoc
    return queryContent().where({ _path: fallbackPath }).findOne().catch(() => null)
  },
  { watch: [locale, normalizedPath] }
)

if (import.meta.server && !doc.value) {
  const event = useRequestEvent()
  if (event) setResponseStatus(event, 404)
}

useSiteSeo({
  title: () =>
    doc.value?.title
      ? `${doc.value.title} — Alejandro Ferrán`
      : `${t.value.blog.notFoundTitle} — Alejandro Ferrán`,
  description: () => doc.value?.description || '',
  path: normalizedPath,
  type: () => (doc.value ? 'article' : 'website'),
  image: () => doc.value?.cover,
  publishedTime: () => doc.value?.date,
  tags: () => doc.value?.tags,
  noindex: () => !doc.value,
})

const { data: orderedPosts } = await useAsyncData(
  `blog-surround-${locale.value}-${normalizedPath.value}`,
  () => fetchLocalizedBlogPosts(locale.value, ['_path', 'title', 'date']),
  { watch: [locale, normalizedPath] }
)

const currentIndex = computed(() =>
  (orderedPosts.value || []).findIndex((p: any) => p._path === normalizedPath.value)
)
const prev = computed(() =>
  currentIndex.value > 0 ? orderedPosts.value?.[currentIndex.value - 1] || null : null
)
const next = computed(() =>
  currentIndex.value >= 0 && currentIndex.value < (orderedPosts.value?.length || 0) - 1
    ? orderedPosts.value?.[currentIndex.value + 1] || null
    : null
)
</script>

<style scoped>
.article-prose :deep(h2) {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 1.125rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  margin-top: 2rem;
  margin-bottom: 0.75rem;
  scroll-margin-top: 5rem;
}

.article-prose :deep(h3) {
  font-size: 1rem;
  font-weight: 600;
  margin-top: 1.5rem;
  margin-bottom: 0.5rem;
}

.article-prose :deep(p) {
  margin-bottom: 1rem;
}

.article-prose :deep(ul),
.article-prose :deep(ol) {
  padding-left: 1.25rem;
  margin-bottom: 1rem;
}

.article-prose :deep(ul) {
  list-style-type: disc;
}

.article-prose :deep(ol) {
  list-style-type: decimal;
}

.article-prose :deep(li) {
  margin-bottom: 0.375rem;
}

.article-prose :deep(pre) {
  padding: 1rem;
  border-radius: 0.5rem;
  border: 1px solid oklch(var(--b3));
  background-color: oklch(var(--b2));
  overflow-x: auto;
  margin: 1.25rem 0;
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.8125rem;
  line-height: 1.65;
}

.article-prose :deep(:not(pre) > code) {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.85em;
  padding: 0.15rem 0.35rem;
  border-radius: 0.25rem;
  background-color: oklch(var(--b2));
  border: 1px solid oklch(var(--b3));
}

.article-prose :deep(a) {
  color: oklch(var(--p));
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>
