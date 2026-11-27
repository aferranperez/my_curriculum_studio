<template>
  <header class="sticky top-0 z-40 border-b border-base-300 bg-base-100/90 backdrop-blur-md">
    <div class="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
      <NuxtLink
        to="/"
        class="flex items-center gap-1.5 font-mono text-sm tracking-tight group shrink-0"
      >
        <span class="text-primary font-bold">~/</span>
        <span class="font-semibold text-base-content group-hover:text-primary transition-colors">
          alejandro-ferran
        </span>
      </NuxtLink>

      <div class="flex items-center gap-2 sm:gap-5 h-full">
        <nav
          class="flex items-center gap-1 sm:gap-5 overflow-x-auto whitespace-nowrap h-full font-mono text-xs"
          aria-label="Primary navigation"
        >
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="relative h-full inline-flex items-center px-2 transition-colors"
            :class="isActive(item.to)
              ? 'text-base-content font-semibold after:content-[\'\'] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-primary'
              : 'text-base-content/60 hover:text-base-content'"
          >
            <span class="hidden md:inline opacity-50 mr-1">{{ item.index }}.</span>{{ item.label }}
          </NuxtLink>
        </nav>

        <button
          type="button"
          class="hidden sm:inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-base-300 bg-base-200 text-xs font-mono text-base-content/70 hover:text-base-content hover:border-primary transition-colors"
          title="Quick search (/)"
          @click="$emit('open-palette')"
        >
          <span>Search</span>
          <kbd class="px-1 py-0.5 rounded bg-base-100 border border-base-300 text-[11px]">/</kbd>
        </button>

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

const navItems = [
  { index: '01', to: '/', label: 'home' },
  { index: '02', to: '/blog', label: 'blog' },
  { index: '03', to: '/cv', label: 'cv' },
  { index: '04', to: '/contact', label: 'contact' },
]

const isActive = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(`${path}/`)
}
</script>