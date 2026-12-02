<template>
  <header class="sticky top-0 z-40 border-b border-base-300 bg-base-100/90 backdrop-blur-md">
    <div class="max-w-5xl mx-auto px-4 sm:px-6 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-3 md:gap-x-5 sm:h-14">
      <NuxtLink
        to="/"
        class="order-1 h-12 sm:h-full flex items-center gap-1.5 font-mono text-sm tracking-tight group shrink-0"
      >
        <span class="text-primary font-bold">~/</span>
        <span class="font-semibold text-base-content group-hover:text-primary transition-colors">
          alejandro-ferran
        </span>
      </NuxtLink>

      <nav
        class="order-3 sm:order-2 w-full sm:w-auto sm:ml-auto flex items-center justify-between sm:justify-start gap-1 sm:gap-3 md:gap-4 border-t border-base-300/60 sm:border-t-0 h-10 sm:h-full overflow-x-auto whitespace-nowrap font-mono text-xs min-w-0"
        :aria-label="t.nav.primaryAria"
      >
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="relative h-full flex-1 sm:flex-none inline-flex items-center justify-center px-2 transition-colors"
          :class="isActive(item.to)
            ? 'text-base-content font-semibold after:content-[\'\'] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-primary'
            : 'text-base-content/60 hover:text-base-content'"
        >
          <span class="hidden lg:inline opacity-50 mr-1">{{ item.index }}.</span>{{ item.label }}
        </NuxtLink>
      </nav>

      <div class="order-2 sm:order-3 flex items-center gap-2 sm:gap-3 h-12 sm:h-full shrink-0">
        <button
          type="button"
          class="hidden md:inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-base-300 bg-base-200 text-xs font-mono text-base-content/70 hover:text-base-content hover:border-primary transition-colors"
          :title="t.nav.searchTitle"
          @click="$emit('open-palette')"
        >
          <span>{{ t.nav.search }}</span>
          <kbd class="px-1 py-0.5 rounded bg-base-100 border border-base-300 text-[11px]">/</kbd>
        </button>

        <BaseLocaleSwitcher />
        <BaseThemeController />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
defineEmits<{
  'open-palette': []
}>()

const route = useRoute()
const { t } = useLocale()

const navItems = computed(() => [
  { index: '01', to: '/', label: t.value.nav.home },
  { index: '02', to: '/blog', label: t.value.nav.blog },
  { index: '03', to: '/cv', label: t.value.nav.cv },
  { index: '04', to: '/contact', label: t.value.nav.contact },
])

const isActive = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(`${path}/`)
}
</script>