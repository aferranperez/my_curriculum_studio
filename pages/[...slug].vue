<template>
  <div>
    <ContentRenderer v-if="doc" :key="doc._path" :value="doc">
      <template #empty>
        <p class="text-sm font-mono text-base-content/60">{{ t.page.empty }}</p>
      </template>
    </ContentRenderer>
    <div v-else class="py-12 space-y-3 text-center">
      <p class="font-mono text-xs text-primary uppercase tracking-widest">404</p>
      <h1 class="text-2xl font-bold">{{ t.page.notFoundTitle }}</h1>
      <NuxtLink to="/" class="inline-block text-xs font-mono text-primary hover:underline">
        {{ t.page.backHome }}
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { locale, t } = useLocale()

const normalizedPath = computed(() =>
  route.path === '/' ? '/' : route.path.replace(/\/+$/, '')
)

const { data: doc } = await useAsyncData(
  `content-page-${locale.value}-${normalizedPath.value}`,
  async () => {
    if (locale.value === 'es' && !normalizedPath.value.startsWith('/es')) {
      const esPath = normalizedPath.value === '/' ? '/es' : `/es${normalizedPath.value}`
      const esDoc = await queryContent().where({ _path: esPath }).findOne().catch(() => null)
      if (esDoc) return esDoc
    }
    return queryContent().where({ _path: normalizedPath.value }).findOne().catch(() => null)
  },
  { watch: [locale, normalizedPath] }
)

if (import.meta.server && !doc.value) {
  const event = useRequestEvent()
  if (event) setResponseStatus(event, 404)
}

useSiteSeo({
  title: () => doc.value?.title || `${t.value.page.notFoundTitle} — Alejandro Ferrán`,
  description: () => doc.value?.description || '',
  path: normalizedPath,
  type: 'website',
  noindex: () => !doc.value,
})
</script>
