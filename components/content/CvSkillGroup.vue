<template>
  <div class="py-3.5 grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-2 sm:gap-4 items-start">
    <div class="font-mono text-xs font-semibold text-base-content sm:pt-1">
      {{ group }}
    </div>
    <div class="flex flex-wrap gap-1.5">
      <span
        v-for="item in items"
        :key="item"
        class="font-mono text-xs px-2 py-0.5 rounded border border-base-300 bg-base-200 text-base-content/75"
      >
        {{ item }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  group: string
  items: string[]
}>()
</script>
