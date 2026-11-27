---
title: "TIL: Geo-Filtering Edge Traffic with Cloudflare Workers"
description: Filtering regional traffic at the edge in 15 lines of JavaScript before requests ever reach origin compute or firewalls.
date: '2026-05-14'
type: TIL
readingTime: 2 min
tags:
  - cloudflare
  - networking
---

When protecting public services from noisy regional scanners, pushing country-level filtering to **Cloudflare Workers** keeps latency near zero and offloads origin firewalls.

## Edge Worker Pattern

Cloudflare injects geolocation metadata directly on `request.cf`:

```ts
export default {
  async fetch(request: Request): Promise<Response> {
    const country = (request as any).cf?.country || 'UNKNOWN'
    const allowed = new Set(['PT', 'ES', 'US', 'GB'])

    if (!allowed.has(country)) {
      return new Response('Access restricted', { status: 403 })
    }

    return fetch(request)
  },
}
```

::callout{title="Quick Tip"}
Always keep an explicit allowlist or bypass header for synthetic health checks and monitoring probes so observability tools are never blocked at the edge.
::
