<template>
  <div>
    <ContentRenderer v-if="doc" :value="doc">
      <template #empty>
        <p class="text-sm font-mono text-base-content/60">No content found for this page.</p>
      </template>
    </ContentRenderer>
    <div v-else class="py-12 space-y-3 text-center">
      <p class="font-mono text-xs text-primary uppercase tracking-widest">404</p>
      <h1 class="text-2xl font-bold">Page not found</h1>
      <NuxtLink to="/" class="inline-block text-xs font-mono text-primary hover:underline">
        ← cd /
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()

const normalizedPath = computed(() =>
  route.path === '/' ? '/' : route.path.replace(/\/+$/, '')
)

const { data: doc } = await useAsyncData(
  () => `content-page-${normalizedPath.value}`,
  () => queryContent(normalizedPath.value).findOne(),
  { watch: [normalizedPath] }
)

watchEffect(() => {
  if (doc.value) {
    useContentHead(doc.value)
  }
})
</script>
