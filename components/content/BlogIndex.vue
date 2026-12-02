<template>
  <div class="space-y-8">
    <div class="space-y-2 max-w-2xl">
      <p class="font-mono text-xs uppercase tracking-widest text-primary font-semibold">
        {{ eyebrow }}
      </p>
      <h1 class="text-3xl font-bold tracking-tight text-base-content">
        {{ title }}
      </h1>
      <div class="text-sm sm:text-base text-base-content/70 leading-6">
        <slot />
      </div>
    </div>

    <!-- Filter Controls -->
    <div class="space-y-3 pb-4 border-b border-base-300">
      <div class="flex flex-col sm:flex-row gap-3">
        <input
          v-model="search"
          type="text"
          :placeholder="t.blog.searchPlaceholder"
          class="flex-1 px-3.5 py-2 text-xs sm:text-sm font-mono rounded-lg border border-base-300 bg-base-200 text-base-content placeholder:text-base-content/40 focus:outline-none focus:border-primary"
        />
        <div class="inline-flex rounded-lg border border-base-300 bg-base-200 p-0.5 self-start overflow-x-auto">
          <button
            v-for="type in postTypes"
            :key="type"
            type="button"
            class="px-2.5 py-1.5 text-xs font-mono rounded-md whitespace-nowrap transition-colors"
            :class="typeFilter === type
              ? 'bg-primary text-primary-content font-semibold'
              : 'text-base-content/70 hover:text-base-content'"
            @click="typeFilter = type"
          >
            {{ type === 'All' ? t.blog.allType : type }}
          </button>
        </div>
      </div>

      <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          v-for="tag in allTags"
          :key="tag"
          type="button"
          class="font-mono text-xs px-2.5 py-1 rounded-md border whitespace-nowrap transition-colors"
          :class="tagFilter === tag
            ? 'border-primary text-primary bg-base-200 font-semibold'
            : 'border-base-300 text-base-content/65 hover:text-base-content'"
          @click="tagFilter = tag"
        >
          {{ tag === 'All' ? t.blog.all : `#${tag}` }}
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-if="filteredPosts.length === 0"
      class="py-12 text-center text-xs font-mono text-base-content/60 border border-dashed border-base-300 rounded-lg"
    >
      {{ t.blog.noResults }}
      <button
        type="button"
        class="text-primary underline ml-1"
        @click="resetFilters"
      >
        {{ t.blog.resetFilters }}
      </button>
    </div>

    <!-- Article List -->
    <div v-else class="divide-y divide-base-300">
      <NuxtLink
        v-for="post in filteredPosts"
        :key="post._path"
        :to="post._path"
        class="py-6 group block space-y-2"
      >
        <div class="flex flex-wrap items-center gap-2 text-xs font-mono text-base-content/55">
          <span class="tabular-nums">{{ post.date }}</span>
          <span v-if="post.type">·</span>
          <span v-if="post.type" class="text-primary font-semibold">{{ post.type }}</span>
          <span v-if="post.readingTime">·</span>
          <span v-if="post.readingTime">{{ post.readingTime }} {{ t.blog.readSuffix }}</span>
        </div>
        <h2 class="text-lg font-semibold text-base-content group-hover:text-primary transition-colors">
          {{ post.title }}
        </h2>
        <p class="text-sm text-base-content/70 leading-6 max-w-2xl">
          {{ post.description }}
        </p>
        <div v-if="post.tags?.length" class="flex flex-wrap gap-1.5 pt-1">
          <span
            v-for="tag in post.tags"
            :key="tag"
            class="font-mono text-xs px-2 py-0.5 rounded border border-base-300 bg-base-200 text-base-content/70"
          >
            #{{ tag }}
          </span>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    eyebrow?: string
    title?: string
  }>(),
  {
    eyebrow: '02 / Engineering Log',
    title: 'Blog, Architecture & TILs',
  }
)

const route = useRoute()
const { locale, t } = useLocale()
const search = ref('')
const typeFilter = ref('All')
const tagFilter = ref(typeof route.query.tag === 'string' ? route.query.tag : 'All')

watch(
  () => route.query.tag,
  (val) => {
    tagFilter.value = typeof val === 'string' && val ? val : 'All'
  }
)

const postTypes = ['All', 'Architecture', 'Deep Dive', 'TIL']

const { data: postsData } = await useAsyncData(
  `blog-index-posts-${locale.value}`,
  () => fetchLocalizedBlogPosts(locale.value),
  { watch: [locale] }
)

const posts = computed(() => postsData.value || [])

const allTags = computed(() => {
  const set = new Set<string>()
  for (const post of posts.value) {
    for (const tag of (post.tags || []) as string[]) {
      set.add(tag)
    }
  }
  return ['All', ...Array.from(set).sort()]
})

const filteredPosts = computed(() => {
  const q = search.value.trim().toLowerCase()
  return posts.value.filter((post: any) => {
    const matchesType = typeFilter.value === 'All' || post.type === typeFilter.value
    const matchesTag = tagFilter.value === 'All' || (post.tags || []).includes(tagFilter.value)
    const matchesSearch =
      !q ||
      (post.title || '').toLowerCase().includes(q) ||
      (post.description || '').toLowerCase().includes(q) ||
      (post.tags || []).some((t: string) => t.toLowerCase().includes(q))
    return matchesType && matchesTag && matchesSearch
  })
})

const resetFilters = () => {
  search.value = ''
  typeFilter.value = 'All'
  tagFilter.value = 'All'
}
</script>
