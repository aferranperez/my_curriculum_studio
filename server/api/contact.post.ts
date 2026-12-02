const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// In-isolate sliding-window rate limiter aligned with Cloudflare Free WAF (5 req / 10s per IP).
// Complements the edge WAF Rate Limiting Rule as defense-in-depth.
const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 10_000
const ipHits = new Map<string, number[]>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const cutoff = now - RATE_LIMIT_WINDOW_MS

  // Prune stale keys periodically to bound memory inside the isolate
  if (ipHits.size > 500) {
    for (const [key, stamps] of ipHits.entries()) {
      const fresh = stamps.filter((ts) => ts > cutoff)
      if (fresh.length) ipHits.set(key, fresh)
      else ipHits.delete(key)
    }
  }

  const recent = (ipHits.get(ip) || []).filter((ts) => ts > cutoff)
  if (recent.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, recent)
    return false
  }
  recent.push(now)
  ipHits.set(ip, recent)
  return true
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function stripControlChars(input: string): string {
  return input.replace(/[\r\n\t]+/g, ' ').trim()
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function extractHostname(urlOrHost: string): string {
  try {
    return new URL(urlOrHost).hostname.toLowerCase()
  } catch {
    return ''
  }
}

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')

  const config = useRuntimeConfig(event)
  const cfEnv = (event.context.cloudflare?.env || {}) as Record<string, string | undefined>
  const requestUrl = getRequestURL(event)

  // Verify Origin header against expected host(s) to block cross-site POST abuse
  const originHeader = getHeader(event, 'origin')
  if (originHeader) {
    const originHost = extractHostname(originHeader)
    const allowedHosts = new Set<string>([requestUrl.hostname.toLowerCase()])
    const configuredSiteUrl = (config.public.siteUrl || '').trim()
    if (configuredSiteUrl) {
      const configuredHost = extractHostname(configuredSiteUrl)
      if (configuredHost) allowedHosts.add(configuredHost)
    }
    if (!originHost || !allowedHosts.has(originHost)) {
      throw createError({
        statusCode: 403,
        statusMessage: 'Forbidden origin.',
      })
    }
  }

  // Per-IP sliding-window rate limit (5 requests / 10 seconds)
  const clientIp =
    getHeader(event, 'cf-connecting-ip') ||
    getHeader(event, 'x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  if (!checkRateLimit(clientIp)) {
    setHeader(event, 'Retry-After', String(Math.ceil(RATE_LIMIT_WINDOW_MS / 1000)))
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many requests. Please wait a few seconds and try again.',
    })
  }

  const rawBody = await readBody<Record<string, unknown> | null>(event).catch(() => null)
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid request payload.',
    })
  }

  // Silently accept honeypot submissions from bots without sending email
  if (asString(rawBody.website).trim().length > 0) {
    return { success: true }
  }

  const name = stripControlChars(asString(rawBody.name))
  const email = stripControlChars(asString(rawBody.email))
  const message = asString(rawBody.message).trim()
  const turnstileToken = asString(rawBody.turnstileToken).trim()

  if (!name || !email || !message) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Please fill in all required fields.',
    })
  }

  if (name.length > 120 || email.length > 254 || message.length > 5000) {
    throw createError({
      statusCode: 400,
      statusMessage: 'One or more fields exceed the allowed length.',
    })
  }

  if (!EMAIL_REGEX.test(email)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Please provide a valid email address.',
    })
  }

  const accountId = config.cloudflareAccountId || cfEnv.NUXT_CLOUDFLARE_ACCOUNT_ID || cfEnv.CLOUDFLARE_ACCOUNT_ID || ''
  const apiToken = config.cloudflareEmailApiToken || cfEnv.NUXT_CLOUDFLARE_EMAIL_API_TOKEN || cfEnv.CLOUDFLARE_EMAIL_API_TOKEN || ''
  const fromEmail = config.contactFromEmail || cfEnv.NUXT_CONTACT_FROM_EMAIL || cfEnv.CONTACT_FROM_EMAIL || ''
  const toEmail = config.contactToEmail || cfEnv.NUXT_CONTACT_TO_EMAIL || cfEnv.CONTACT_TO_EMAIL || 'alejandroferran@proton.me'
  const turnstileSecret = config.turnstileSecretKey || cfEnv.NUXT_TURNSTILE_SECRET_KEY || cfEnv.TURNSTILE_SECRET_KEY || ''
  const turnstileSiteKey = (config.public.turnstileSiteKey || '').trim()

  // Fail closed if Turnstile is enabled on the frontend but secret key is missing on the server
  if (turnstileSiteKey && !turnstileSecret) {
    console.error('[contact] NUXT_PUBLIC_TURNSTILE_SITE_KEY is set without NUXT_TURNSTILE_SECRET_KEY.')
    throw createError({
      statusCode: 500,
      statusMessage: 'Anti-spam service is temporarily unavailable. Please email alejandroferran@proton.me directly.',
    })
  }

  // Verify Cloudflare Turnstile token and hostname when secret key is configured
  if (turnstileSecret) {
    if (!turnstileToken) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Please complete the anti-spam verification.',
      })
    }

    const remoteIp = getHeader(event, 'cf-connecting-ip') || ''
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: turnstileSecret,
        response: turnstileToken,
        ...(remoteIp ? { remoteip: remoteIp } : {}),
      }),
    })

    const verifyData = (await verifyRes.json().catch(() => ({}))) as {
      success?: boolean
      hostname?: string
    }

    const expectedHosts = new Set<string>([requestUrl.hostname.toLowerCase()])
    const configuredSiteUrl = (config.public.siteUrl || '').trim()
    if (configuredSiteUrl) {
      const configuredHost = extractHostname(configuredSiteUrl)
      if (configuredHost) expectedHosts.add(configuredHost)
    }

    const isLocalHost =
      requestUrl.hostname === 'localhost' || requestUrl.hostname === '127.0.0.1'
    const hostnameMatches =
      isLocalHost ||
      !verifyData.hostname ||
      expectedHosts.has(verifyData.hostname.toLowerCase())

    if (!verifyData.success || !hostnameMatches) {
      throw createError({
        statusCode: 403,
        statusMessage: 'Anti-spam verification failed. Please try again.',
      })
    }
  }

  if (!accountId || !apiToken || !fromEmail) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Email service is not configured yet. Please email alejandroferran@proton.me directly.',
    })
  }

  const safeName = escapeHtml(name)
  const safeEmail = escapeHtml(email)
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br>')

  const textBody = [
    'New portfolio contact message',
    '-----------------------------',
    `From: ${name} <${email}>`,
    '',
    message,
  ].join('\n')

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; color: #0f172a; line-height: 1.6;">
      <h2 style="margin: 0 0 12px; font-size: 18px;">New portfolio contact message</h2>
      <p style="margin: 0 0 16px; font-size: 14px; color: #475569;">
        <strong>From:</strong> ${safeName} (&lt;${safeEmail}&gt;)
      </p>
      <div style="padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px; background: #f8fafc; font-size: 14px;">
        ${safeMessage}
      </div>
    </div>
  `.trim()

  const cfRes = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/email/sending/send`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: {
          address: fromEmail,
          name: 'Alejandro Ferrán Portfolio',
        },
        to: toEmail,
        reply_to: email,
        subject: `[Portfolio] Message from ${name}`,
        text: textBody,
        html: htmlBody,
      }),
    }
  )

  const cfData = (await cfRes.json().catch(() => ({}))) as {
    success?: boolean
    result?: { message_id?: string }
    errors?: Array<{ message?: string }>
  }

  if (!cfRes.ok || cfData.success === false) {
    console.error('[contact] Cloudflare Email Service error:', cfRes.status, cfData.errors)
    throw createError({
      statusCode: 502,
      statusMessage: 'Unable to send message right now. Please email alejandroferran@proton.me directly.',
    })
  }

  return {
    success: true,
    messageId: cfData.result?.message_id || null,
  }
})
