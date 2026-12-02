<template>
  <div class="space-y-14">
    <!-- Two-Column DevOps Editorial Hero -->
    <section class="grid grid-cols-1 lg:grid-cols-[1.05fr_1.15fr] gap-8 lg:gap-10 items-start">
      <div class="space-y-5">
        <div class="font-mono text-xs uppercase tracking-widest text-primary font-semibold">
          {{ eyebrow }}
        </div>
        <h1 class="text-3xl sm:text-4xl font-bold tracking-tight text-base-content leading-tight">
          {{ name }}
        </h1>
        <div class="text-sm sm:text-base text-base-content/75 leading-7 space-y-3">
          <slot name="bio" />
        </div>
        <div class="flex flex-wrap items-center gap-3 pt-1">
          <NuxtLink
            to="/blog"
            class="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-content font-mono text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            {{ t.home.readBlog }}
          </NuxtLink>
          <NuxtLink
            to="/cv"
            class="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-base-300 bg-base-200 text-base-content font-mono text-xs font-medium hover:border-primary transition-colors"
          >
            {{ t.home.openCv }}
          </NuxtLink>
        </div>
      </div>

      <div class="min-w-0">
        <BaseHybridTopology />
      </div>
    </section>

    <!-- Knowledge Domains -->
    <section v-if="domainCounts.length" class="space-y-3">
      <div class="font-mono text-xs uppercase tracking-wider text-base-content/60 font-semibold">
        {{ t.home.domainsHeading }}
      </div>
      <div class="flex flex-wrap gap-2">
        <NuxtLink
          v-for="domain in domainCounts"
          :key="domain.tag"
          :to="`/blog?tag=${encodeURIComponent(domain.tag)}`"
          class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-base-300 bg-base-200/70 hover:border-primary transition-colors text-xs font-mono"
        >
          <span class="text-base-content">#{{ domain.tag }}</span>
          <span class="text-base-content/50">{{ domain.count }}</span>
        </NuxtLink>
      </div>
    </section>

    <!-- Recent Engineering Log -->
    <section class="space-y-4">
      <div class="flex items-baseline justify-between">
        <h2 class="text-base font-semibold tracking-tight font-mono text-base-content">
          <span class="text-primary">#</span> {{ t.home.recentHeading }}
        </h2>
        <NuxtLink to="/blog" class="text-xs font-mono text-primary hover:underline">
          {{ t.home.viewAll }} ({{ allPosts.length }}) →
        </NuxtLink>
      </div>

      <div class="divide-y divide-base-300 border-y border-base-300">
        <NuxtLink
          v-for="post in recentPosts"
          :key="post._path"
          :to="post._path"
          class="py-4 group grid grid-cols-1 sm:grid-cols-[110px_1fr_auto] gap-1.5 sm:gap-5 items-baseline"
        >
          <div class="font-mono text-xs text-base-content/55 tabular-nums">
            {{ post.date }}
          </div>
          <div class="space-y-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span
                v-if="post.type"
                class="font-mono text-xs px-1.5 py-0.5 rounded border border-base-300 bg-base-200 text-primary"
              >
                {{ post.type }}
              </span>
              <h3 class="text-sm sm:text-base font-semibold text-base-content group-hover:text-primary transition-colors">
                {{ post.title }}
              </h3>
            </div>
            <p class="text-xs sm:text-sm text-base-content/70 leading-6">
              {{ post.description }}
            </p>
          </div>
          <div class="font-mono text-xs text-base-content/55 whitespace-nowrap">
            {{ post.readingTime || t.home.defaultReadTime }}
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    eyebrow?: string
    name?: string
  }>(),
  {
    eyebrow: 'Cloud Infrastructure & DevOps Engineer',
    name: 'Alejandro J. Ferrán Pérez',
  }
)

const { locale, t } = useLocale()

const { data: postsData } = await useAsyncData(
  `home-recent-posts-${locale.value}`,
  () => fetchLocalizedBlogPosts(locale.value),
  { watch: [locale] }
)

const allPosts = computed(() => postsData.value || [])
const recentPosts = computed(() => allPosts.value.slice(0, 4))

const domainCounts = computed(() => {
  const map = new Map<string, number>()
  for (const post of allPosts.value) {
    for (const tag of (post.tags || []) as string[]) {
      map.set(tag, (map.get(tag) || 0) + 1)
    }
  }
  return Array.from(map.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
})
</script>
