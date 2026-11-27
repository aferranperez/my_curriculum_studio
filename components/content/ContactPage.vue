<template>
  <div class="grid grid-cols-1 md:grid-cols-[1fr_1.2fr] gap-10 items-start">
    <div class="space-y-5">
      <div class="space-y-2">
        <p class="font-mono text-xs uppercase tracking-widest text-primary font-semibold">
          04 / Contact
        </p>
        <h1 class="text-3xl font-bold tracking-tight text-base-content">
          {{ title }}
        </h1>
        <div class="text-sm text-base-content/70 leading-6">
          <slot name="intro" />
        </div>
      </div>

      <div class="space-y-2.5 text-xs sm:text-sm border-t border-base-300 pt-5 font-mono">
        <div class="flex justify-between gap-2">
          <span class="text-base-content/55">email</span>
          <a :href="`mailto:${email}`" class="hover:text-primary transition-colors">{{ email }}</a>
        </div>
        <div class="flex justify-between gap-2">
          <span class="text-base-content/55">phone</span>
          <span>{{ phone }}</span>
        </div>
        <div class="flex justify-between gap-2">
          <span class="text-base-content/55">location</span>
          <span>{{ location }}</span>
        </div>
        <div class="flex justify-between gap-2">
          <span class="text-base-content/55">linkedin</span>
          <a
            href="https://linkedin.com/in/alejandro-ferran"
            target="_blank"
            rel="noopener noreferrer"
            class="hover:text-primary transition-colors"
          >
            /in/alejandro-ferran
          </a>
        </div>
        <div class="flex justify-between gap-2">
          <span class="text-base-content/55">github</span>
          <a
            href="https://github.com/aferranperez"
            target="_blank"
            rel="noopener noreferrer"
            class="hover:text-primary transition-colors"
          >
            @aferranperez
          </a>
        </div>
      </div>
    </div>

    <div>
      <slot name="form">
        <ContactForm />
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    email?: string
    phone?: string
    location?: string
  }>(),
  {
    title: 'Get in touch',
    email: 'alejandroferran@proton.me',
    phone: '+351 930 530 170',
    location: 'Lisbon, Portugal',
  }
)
</script>
