<template>
  <div
    :data-theme="theme ? 'dark' : 'light'"
    :class="{ dark: theme }"
    class="min-h-screen flex flex-col overflow-x-clip bg-base-100 text-base-content antialiased selection:bg-primary/20 selection:text-primary"
  >
    <LayoutNavBar @open-palette="paletteOpen = true" />

    <main class="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <slot />
    </main>

    <LayoutFooter />

    <BaseCommandPalette v-model:open="paletteOpen" />
  </div>
</template>

<script setup lang="ts">
const theme = useState<boolean>('theme', () => false)
const paletteOpen = ref(false)
const route = useRoute()
const { locale, setLocale } = useLocale()

watch(
  () => route.query.lang,
  (val) => {
    if (val === 'es' || val === 'en') {
      setLocale(val)
    }
  }
)

useHead(() => ({
  htmlAttrs: {
    lang: locale.value,
  },
}))
</script>
