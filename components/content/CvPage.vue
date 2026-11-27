<template>
  <div class="space-y-12">
    <!-- CV Header -->
    <section class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-base-300">
      <div class="space-y-2">
        <p class="font-mono text-xs uppercase tracking-widest text-primary font-semibold">
          03 / Curriculum Vitae
        </p>
        <h1 class="text-3xl font-bold tracking-tight text-base-content">
          {{ name }}
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 font-mono">
          {{ location }} · {{ email }} · {{ phone }}
        </p>
      </div>
      <a
        v-if="pdfUrl"
        :href="pdfUrl"
        download
        class="self-start sm:self-auto px-3.5 py-2 rounded-lg border border-base-300 bg-base-200 text-xs font-mono font-medium hover:border-primary transition-colors"
      >
        ↓ download_cv.pdf
      </a>
    </section>

    <!-- Summary -->
    <section class="space-y-2 max-w-3xl">
      <h2 class="font-mono text-xs uppercase tracking-wider text-base-content/60 font-semibold">
        # Summary
      </h2>
      <div class="text-sm sm:text-base leading-7 text-base-content/90">
        <slot name="summary" />
      </div>
    </section>

    <!-- Technical Stack -->
    <section class="space-y-4">
      <h2 class="font-mono text-xs uppercase tracking-wider text-base-content/60 font-semibold">
        # Technical Stack
      </h2>
      <div class="divide-y divide-base-300 border-y border-base-300">
        <slot name="skills" />
      </div>
    </section>

    <!-- Professional Experience -->
    <section class="space-y-6">
      <h2 class="font-mono text-xs uppercase tracking-wider text-base-content/60 font-semibold">
        # Experience
      </h2>
      <div class="space-y-8">
        <slot name="experience" />
      </div>
    </section>

    <!-- Education & Languages -->
    <section class="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-base-300">
      <div class="space-y-1.5">
        <h2 class="font-mono text-xs uppercase tracking-wider text-base-content/60 font-semibold">
          # Education
        </h2>
        <div class="text-sm text-base-content/85 space-y-1">
          <slot name="education" />
        </div>
      </div>
      <div class="space-y-2">
        <h2 class="font-mono text-xs uppercase tracking-wider text-base-content/60 font-semibold">
          # Languages
        </h2>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="lang in languages"
            :key="lang"
            class="font-mono text-xs px-2.5 py-1 rounded border border-base-300 bg-base-200 text-base-content/85"
          >
            {{ lang }}
          </span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    name?: string
    location?: string
    email?: string
    phone?: string
    pdfUrl?: string
    languages?: string[]
  }>(),
  {
    name: 'Alejandro J. Ferrán Pérez',
    location: 'Lisbon, Portugal',
    email: 'alejandroferran@proton.me',
    phone: '+351 930 530 170',
    pdfUrl: '/cv-alejandro.pdf',
    languages: () => ['Spanish · Native', 'English · B1', 'Portuguese · B1'],
  }
)
</script>
