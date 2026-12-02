<template>
  <form
    class="p-6 rounded-xl border border-base-300 bg-base-200/70 space-y-4"
    @submit.prevent="handleSubmit"
  >
    <!-- Honeypot anti-spam field (hidden from human users) -->
    <div class="hidden" aria-hidden="true">
      <label for="contact-website">Website</label>
      <input
        id="contact-website"
        v-model="website"
        type="text"
        name="website"
        tabindex="-1"
        autocomplete="off"
      />
    </div>

    <div class="space-y-1.5">
      <label class="block text-xs font-mono text-base-content/65" for="contact-name">{{ t.contact.form.name }}</label>
      <input
        id="contact-name"
        v-model="name"
        type="text"
        name="name"
        maxlength="120"
        :placeholder="t.contact.form.namePlaceholder"
        required
        class="w-full px-3 py-2 text-sm rounded-lg border border-base-300 bg-base-100 text-base-content focus:outline-none focus:border-primary"
      />
    </div>

    <div class="space-y-1.5">
      <label class="block text-xs font-mono text-base-content/65" for="contact-email">{{ t.contact.form.email }}</label>
      <input
        id="contact-email"
        v-model="email"
        type="email"
        name="email"
        maxlength="254"
        :placeholder="t.contact.form.emailPlaceholder"
        required
        class="w-full px-3 py-2 text-sm rounded-lg border border-base-300 bg-base-100 text-base-content focus:outline-none focus:border-primary"
      />
    </div>

    <div class="space-y-1.5">
      <label class="block text-xs font-mono text-base-content/65" for="contact-message">{{ t.contact.form.message }}</label>
      <textarea
        id="contact-message"
        v-model="message"
        name="message"
        rows="4"
        maxlength="5000"
        :placeholder="t.contact.form.messagePlaceholder"
        required
        class="w-full px-3 py-2 text-sm rounded-lg border border-base-300 bg-base-100 text-base-content focus:outline-none focus:border-primary"
      />
    </div>

    <!-- Cloudflare Turnstile Widget (rendered when NUXT_PUBLIC_TURNSTILE_SITE_KEY is set) -->
    <div v-if="turnstileSiteKey" class="pt-1">
      <div ref="turnstileContainer" />
    </div>

    <div
      v-if="successMessage"
      class="px-3 py-2 rounded-lg border border-success/40 bg-success/10 text-xs font-mono text-success"
    >
      {{ successMessage }}
    </div>
    <div
      v-if="errorMessage"
      class="px-3 py-2 rounded-lg border border-error/40 bg-error/10 text-xs font-mono text-error"
    >
      {{ errorMessage }}
    </div>

    <button
      type="submit"
      :disabled="loading || (Boolean(turnstileSiteKey) && !turnstileToken)"
      class="w-full py-2.5 px-4 rounded-lg bg-primary text-primary-content text-xs font-mono font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
    >
      <span v-if="loading">{{ t.contact.form.sending }}</span>
      <span v-else>{{ t.contact.form.submit }}</span>
    </button>
  </form>
</template>

<script setup lang="ts">
declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        options: {
          sitekey: string
          theme?: 'light' | 'dark' | 'auto'
          callback: (token: string) => void
          'expired-callback'?: () => void
          'error-callback'?: () => void
        }
      ) => string
      reset: (widgetId?: string) => void
      remove: (widgetId?: string) => void
    }
  }
}

const config = useRuntimeConfig()
const theme = useState<boolean>('theme', () => false)
const { t } = useLocale()
const turnstileSiteKey = computed(() => config.public.turnstileSiteKey || '')

const name = ref('')
const email = ref('')
const message = ref('')
const website = ref('')
const turnstileToken = ref('')
const turnstileContainer = ref<HTMLElement | null>(null)
const widgetId = ref<string | null>(null)

const loading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const mountTurnstile = () => {
  if (!turnstileSiteKey.value || !turnstileContainer.value || !window.turnstile) return
  if (widgetId.value) {
    window.turnstile.remove(widgetId.value)
    widgetId.value = null
  }
  turnstileToken.value = ''
  widgetId.value = window.turnstile.render(turnstileContainer.value, {
    sitekey: turnstileSiteKey.value,
    theme: theme.value ? 'dark' : 'light',
    callback: (token: string) => {
      turnstileToken.value = token
    },
    'expired-callback': () => {
      turnstileToken.value = ''
    },
    'error-callback': () => {
      turnstileToken.value = ''
    },
  })
}

onMounted(() => {
  if (!turnstileSiteKey.value) return
  if (window.turnstile) {
    mountTurnstile()
    return
  }

  const existing = document.querySelector<HTMLScriptElement>('script[data-cf-turnstile]')
  if (existing) {
    existing.addEventListener('load', mountTurnstile, { once: true })
    return
  }

  const script = document.createElement('script')
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  script.async = true
  script.defer = true
  script.dataset.cfTurnstile = 'true'
  script.addEventListener('load', mountTurnstile, { once: true })
  document.head.appendChild(script)
})

watch(theme, () => {
  if (turnstileSiteKey.value && window.turnstile) {
    mountTurnstile()
  }
})

onBeforeUnmount(() => {
  if (widgetId.value && window.turnstile) {
    window.turnstile.remove(widgetId.value)
  }
})

const handleSubmit = async () => {
  loading.value = true
  successMessage.value = ''
  errorMessage.value = ''

  try {
    const res = await $fetch('/api/contact', {
      method: 'POST',
      body: {
        name: name.value,
        email: email.value,
        message: message.value,
        website: website.value,
        turnstileToken: turnstileToken.value,
      },
    })

    if (res) {
      successMessage.value = t.value.contact.form.success
      name.value = ''
      email.value = ''
      message.value = ''
      website.value = ''
      turnstileToken.value = ''
      if (widgetId.value && window.turnstile) {
        window.turnstile.reset(widgetId.value)
      }
    }
  } catch (err: any) {
    errorMessage.value =
      err?.data?.statusMessage ||
      t.value.contact.form.fallbackError
    if (widgetId.value && window.turnstile) {
      window.turnstile.reset(widgetId.value)
      turnstileToken.value = ''
    }
  } finally {
    loading.value = false
  }
}
</script>
