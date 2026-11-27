<template>
  <form
    class="p-6 rounded-xl border border-base-300 bg-base-200/70 space-y-4"
    @submit.prevent="handleSubmit"
  >
    <div class="space-y-1.5">
      <label class="block text-xs font-mono text-base-content/65" for="contact-name">name</label>
      <input
        id="contact-name"
        v-model="name"
        type="text"
        name="name"
        placeholder="Your name"
        required
        class="w-full px-3 py-2 text-sm rounded-lg border border-base-300 bg-base-100 text-base-content focus:outline-none focus:border-primary"
      />
    </div>

    <div class="space-y-1.5">
      <label class="block text-xs font-mono text-base-content/65" for="contact-email">email</label>
      <input
        id="contact-email"
        v-model="email"
        type="email"
        name="email"
        placeholder="you@company.com"
        required
        class="w-full px-3 py-2 text-sm rounded-lg border border-base-300 bg-base-100 text-base-content focus:outline-none focus:border-primary"
      />
    </div>

    <div class="space-y-1.5">
      <label class="block text-xs font-mono text-base-content/65" for="contact-message">message</label>
      <textarea
        id="contact-message"
        v-model="message"
        name="message"
        rows="4"
        placeholder="Tell me about the project or role..."
        required
        class="w-full px-3 py-2 text-sm rounded-lg border border-base-300 bg-base-100 text-base-content focus:outline-none focus:border-primary"
      />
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
      :disabled="loading"
      class="w-full py-2.5 px-4 rounded-lg bg-primary text-primary-content text-xs font-mono font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
    >
      <span v-if="loading">sending...</span>
      <span v-else>send_message()</span>
    </button>
  </form>
</template>

<script setup lang="ts">
const name = ref('')
const email = ref('')
const message = ref('')
const loading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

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
      },
    })

    if (res) {
      successMessage.value = '200 OK — Message sent successfully.'
      name.value = ''
      email.value = ''
      message.value = ''
    }
  } catch {
    errorMessage.value = 'Failed to send message. Please email alejandroferran@proton.me directly.'
  } finally {
    loading.value = false
  }
}
</script>
