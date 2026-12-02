<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
      @click="close"
    >
      <div
        class="w-full max-w-lg rounded-xl border border-base-300 bg-base-100 text-base-content shadow-2xl overflow-hidden"
        @click.stop
      >
        <div class="flex items-center gap-2 px-4 py-3 border-b border-base-300">
          <span class="font-mono text-xs text-primary font-bold">&gt;</span>
          <input
            ref="inputRef"
            v-model="query"
            type="text"
            :placeholder="t.palette.placeholder"
            class="w-full bg-transparent text-sm font-mono focus:outline-none placeholder:text-base-content/40"
          />
          <button
            type="button"
            class="text-xs font-mono text-base-content/60 hover:text-base-content"
            @click="close"
          >
            ESC
          </button>
        </div>

        <div class="max-h-80 overflow-y-auto divide-y divide-base-300">
          <div
            v-if="results.length === 0"
            class="p-4 text-xs font-mono text-base-content/60"
          >
            {{ t.palette.noMatches }} "{{ query }}"
          </div>
          <button
            v-for="item in results"
            :key="item.to"
            type="button"
            class="w-full text-left px-4 py-2.5 hover:bg-base-200 transition-colors flex flex-col gap-0.5"
            @click="go(item.to)"
          >
            <span class="text-sm font-medium text-base-content">{{ item.label }}</span>
            <span class="text-xs font-mono text-base-content/60">{{ item.sub }}</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
const open = defineModel<boolean>('open', { default: false })
const router = useRouter()
const { locale, t } = useLocale()
const query = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

const { data: posts } = await useAsyncData(
  `palette-blog-posts-${locale.value}`,
  () => fetchLocalizedBlogPosts(locale.value, ['_path', 'title', 'date', 'type', 'tags']),
  { watch: [locale] }
)

const staticPages = computed(() => [
  { label: t.value.palette.pages.home.label, sub: t.value.palette.pages.home.sub, to: '/' },
  { label: t.value.palette.pages.blog.label, sub: t.value.palette.pages.blog.sub, to: '/blog' },
  { label: t.value.palette.pages.cv.label, sub: t.value.palette.pages.cv.sub, to: '/cv' },
  { label: t.value.palette.pages.contact.label, sub: t.value.palette.pages.contact.sub, to: '/contact' },
])

const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  const blogItems = (posts.value || []).map((p: any) => ({
    label: p.title || p._path,
    sub: `${p.date || ''} · ${p.type || t.value.palette.articleFallback}${p.tags?.length ? ' · #' + p.tags.join(' #') : ''}`,
    to: p._path,
  }))
  const all = [...staticPages.value, ...blogItems]
  if (!q) return all
  return all.filter(
    (item) => item.label.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q)
  )
})

const close = () => {
  open.value = false
  query.value = ''
}

const go = (to: string) => {
  close()
  router.push(to)
}

watch(open, async (isOpen) => {
  if (isOpen) {
    await nextTick()
    inputRef.value?.focus()
  }
})

const onKeydown = (e: KeyboardEvent) => {
  const tag = (document.activeElement as HTMLElement | null)?.tagName
  if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
    e.preventDefault()
    open.value = true
  } else if (e.key === 'Escape' && open.value) {
    close()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>
