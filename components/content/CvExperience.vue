<template>
  <div class="pl-4 border-l-2 border-base-300 hover:border-primary transition-colors space-y-2.5">
    <div>
      <h3 class="text-base font-semibold text-base-content">
        {{ role }}
        <span class="text-base-content/60 font-normal"> — {{ company }}</span>
      </h3>
      <p v-if="context" class="text-xs text-base-content/60 mt-0.5">
        {{ context }}
      </p>
    </div>

    <div v-if="tags?.length" class="flex flex-wrap gap-1.5">
      <span
        v-for="tag in tags"
        :key="tag"
        class="font-mono text-xs px-2 py-0.5 rounded bg-base-200 border border-base-300 text-primary"
      >
        {{ tag }}
      </span>
    </div>

    <div class="cv-bullets text-sm text-base-content/75 leading-6">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  role: string
  company: string
  context?: string
  tags?: string[]
}>()
</script>

<style scoped>
.cv-bullets :deep(ul) {
  list-style-type: disc;
  padding-left: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}
</style>
