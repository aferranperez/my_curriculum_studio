<template>
  <button
    type="button"
    class="inline-flex items-center rounded-md border border-base-300 bg-base-200 p-0.5 font-mono text-[11px] shrink-0 transition-colors hover:border-primary"
    :title="t.nav.switchLanguage"
    :aria-label="t.nav.switchLanguage"
    @click="toggleLocale"
  >
    <span
      class="px-1.5 py-0.5 rounded transition-colors"
      :class="locale === 'en' ? 'bg-primary text-primary-content font-semibold' : 'text-base-content/60'"
    >
      EN
    </span>
    <span
      class="px-1.5 py-0.5 rounded transition-colors"
      :class="locale === 'es' ? 'bg-primary text-primary-content font-semibold' : 'text-base-content/60'"
    >
      ES
    </span>
  </button>
</template>

<script setup lang="ts">
const { locale, toggleLocale, t } = useLocale()
</script>
