<template>
  <div class="my-6 p-4 rounded-lg border-l-2 border-primary bg-base-200/80 text-sm">
    <div v-if="title" class="font-mono text-xs uppercase tracking-wider text-primary font-semibold mb-1">
      {{ title }}
    </div>
    <div class="text-base-content/80 leading-6">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
  }>(),
  {
    title: 'Runbook Tip',
  }
)
</script>
