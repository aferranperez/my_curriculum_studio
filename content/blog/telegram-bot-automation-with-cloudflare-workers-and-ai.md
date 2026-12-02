---
title: Building a Serverless Telegram Bot with Cloudflare Workers, KV, and Workers AI
description: Architecting an interactive Telegram bot entirely on Cloudflare Workers—covering webhook security, async processing with ctx.waitUntil, multimodal Workers AI extraction, and KV-backed inline keyboard workflows.
date: '2026-12-02'
type: Deep Dive
readingTime: 7 min
tags:
  - cloudflare
  - telegram
  - serverless
  - ai
  - typescript
---

Messaging apps make surprisingly good frontends for lightweight personal automation. Instead of building and maintaining a mobile app just to capture structured entries from photos or quick text notes, **Telegram** already provides chat UI, media uploads, inline buttons, and push notifications—while **Cloudflare Workers** can handle the entire webhook, AI parsing, and state machine at the edge with zero servers to manage.

This deep dive walks through the architecture and key code patterns behind a serverless Telegram bot built in TypeScript on Cloudflare Workers, **Workers AI**, and **Workers KV**, acting as an interactive capture-and-confirm layer in front of any downstream REST API.

## Edge Architecture & Wrangler Bindings

The entire backend consists of a single Cloudflare Worker wired to two native edge bindings in `wrangler.jsonc`:

- **Workers AI (`AI`)**: Runs a multimodal vision/text model (`@cf/meta/llama-4-scout-17b-16e-instruct`) to extract structured JSON payloads from natural-language messages or uploaded photos.
- **Workers KV (`KV`)**: Stores short-lived interactive drafts (with automatic TTL expiration) and caches reference metadata from the downstream service so Telegram interactions stay fast.

```jsonc
// wrangler.jsonc
{
  "name": "telegram-automation-worker",
  "main": "src/index.ts",
  "compatibility_date": "2025-10-01",
  "observability": { "enabled": true },
  "ai": { "binding": "AI" },
  "kv_namespaces": [
    { "binding": "KV", "id": "<YOUR_KV_NAMESPACE_ID>" }
  ],
  "vars": {
    "AI_MODEL": "@cf/meta/llama-4-scout-17b-16e-instruct",
    "TIMEZONE": "Europe/Madrid"
  }
}
```

All sensitive credentials (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `ALLOWED_CHAT_IDS`, and the downstream API token) are stored strictly via `wrangler secret put`—never committed to configuration files.

## Webhook Security & Non-Blocking Processing

One of the most common pitfalls with Telegram webhooks is letting slow work (downloading images, running AI inference, calling external APIs) block the HTTP response. If Telegram does not receive a quick `200 OK`, it assumes delivery failed and retries the same update repeatedly.

Cloudflare Workers solves this cleanly with `ctx.waitUntil()`: verify the shared secret header, acknowledge Telegram immediately, and run the actual handler in the background.

```ts
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "POST" && url.pathname === "/telegram") {
      if (request.headers.get("X-Telegram-Bot-Api-Secret-Token") !== env.TELEGRAM_WEBHOOK_SECRET) {
        return new Response("forbidden", { status: 403 });
      }

      const update = (await request.json()) as TgUpdate;
      // Acknowledge Telegram immediately so retries are never triggered during AI inference.
      ctx.waitUntil(handleUpdate(env, update));
      return new Response("ok");
    }

    if (request.method === "GET" && url.pathname === "/setup") {
      if (url.searchParams.get("secret") !== env.TELEGRAM_WEBHOOK_SECRET) {
        return new Response("forbidden", { status: 403 });
      }
      const webhook = await tg.call(env, "setWebhook", {
        url: `${url.origin}/telegram`,
        secret_token: env.TELEGRAM_WEBHOOK_SECRET,
        allowed_updates: ["message", "callback_query"],
        drop_pending_updates: true,
      });
      return Response.json({ ok: true, webhook });
    }

    return new Response("worker ok");
  },
} satisfies ExportedHandler<Env>;
```

Inside `handleMessage` and `handleCallback`, a second authorization layer checks `msg.chat.id` against a comma-separated `ALLOWED_CHAT_IDS` secret so even if someone discovers the bot handle, unauthorized chats are rejected immediately.

::callout{title="Security Tip"}
Combine `X-Telegram-Bot-Api-Secret-Token` validation (proving the HTTP request came from Telegram) with an explicit `ALLOWED_CHAT_IDS` check (proving the message came from an authorized user). Neither check alone is sufficient for a private automation bot.
::

## Zero-Dependency Telegram Bot API Client

Rather than pulling a heavyweight Node bot framework into a Workers isolate, the Telegram integration is a thin, strongly typed `fetch` client (~80 lines) covering messages, in-place edits, callback acknowledgments, chat actions, and binary file downloads:

```ts
async function call<T = unknown>(env: Env, method: string, payload: unknown): Promise<T> {
  const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const body = (await res.json()) as { ok: boolean; result: T; description?: string };
  if (!body.ok) {
    // Re-rendering identical message content is harmless during interactive edits.
    if (body.description?.includes("message is not modified")) return undefined as T;
    throw new Error(`Telegram ${method}: ${body.description}`);
  }
  return body.result;
}
```

Two small details make a big difference in practice:

1. **In-place message updates**: When a user sends a photo or text, the bot immediately replies with `"🔎 Analyzing…"` and stores that `message_id`. Every subsequent step—draft preview, category selection, confirmation, or error—updates the same message via `editMessageText`, keeping the chat thread clean.
2. **Smart photo sizing**: Telegram delivers every uploaded photo as an array of `PhotoSize` variants. Selecting the largest variant up to `1600px` keeps text legible for OCR while minimizing transfer size and vision token usage:

```ts
export function pickPhoto(photos: TgPhotoSize[]): TgPhotoSize {
  const sorted = [...photos].sort((a, b) => a.width * a.height - b.width * b.height);
  const fit = sorted.filter((p) => Math.max(p.width, p.height) <= 1600);
  return fit.length ? fit[fit.length - 1] : sorted[0];
}
```

Downloading media is a two-step Bot API flow: call `getFile` with the `file_id` to resolve `file_path`, then fetch the binary stream from `https://api.telegram.org/file/bot<TOKEN>/<file_path>` into an `ArrayBuffer`.

## Multimodal Extraction with Workers AI

Once the Worker has the text caption and/or image bytes, it invokes **Workers AI** with a strict JSON Schema (`response_format: { type: "json_schema" }`) and low temperature (`0.1`) so the model returns predictable, structured fields instead of conversational prose.

Because `String.fromCharCode(...bytes)` can hit V8's argument stack limit on multi-megabyte photos, the Base64 encoder processes the `ArrayBuffer` in `32 KB` chunks:

```ts
function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

const result = await env.AI.run(model, {
  messages: [
    { role: "system", content: systemPrompt },
    {
      role: "user",
      content: [
        ...(image
          ? [{ type: "image_url", image_url: { url: `data:${image.mime};base64,${toBase64(image.data)}` } }]
          : []),
        { type: "text", text: userPrompt },
      ],
    },
  ],
  response_format: { type: "json_schema", json_schema: SCHEMA },
  max_tokens: 600,
  temperature: 0.1,
});
```

Even with JSON schema constraints, real-world inputs are messy—models occasionally wrap output in Markdown fences or return locale-formatted numbers (`"1.234,56"` vs `"1,234.56"`). Passing the raw output through a defensive `parseJsonLoose` + normalizer step guarantees type-safe values before anything touches application state.

## Human-in-the-Loop Drafts with KV & Inline Keyboards

Blindly forwarding AI extractions straight into a downstream API is a recipe for bad records. Instead, every extraction creates a **Draft** stored in **Workers KV** with a 3-day TTL (`expirationTtl: 3 * 24 * 60 * 60`) and renders an interactive preview in Telegram using Inline Keyboards.

Telegram caps `callback_data` at **64 bytes**, so actions are encoded in a compact colon-delimited format (`<action>:<draftId>:<arg>`), using a 10-character random ID generated via Web Crypto (`crypto.getRandomValues`):

```ts
export const drafts = {
  get: (env: Env, id: string) => env.KV.get<Draft>(`draft:${id}`, "json"),
  put: (env: Env, d: Draft) =>
    env.KV.put(`draft:${d.id}`, JSON.stringify(d), { expirationTtl: 3 * 24 * 60 * 60 }),
  delete: (env: Env, id: string) => env.KV.delete(`draft:${id}`),
};
```

From that single message, the user can:
- Tap **Account** or **Category** to open a paginated inline keyboard (`cat:<id>:<page>`) and override any inferred field.
- Flip the entry sign or **Discard** (`no:<id>`) to delete the KV entry immediately.
- Tap **Confirm** (`ok:<id>`) to dispatch the validated payload to the downstream service.

### Preventing Duplicate Writes on Double-Tap

Users on mobile connections frequently tap confirmation buttons twice. Before calling the downstream API, the callback handler transitions the KV draft state from `"pending"` to `"saving"`, guarding against duplicate submissions while preserving retryability if the remote API returns an error:

```ts
case "ok": {
  if (draft.status === "saved") return void (await tg.answerCallback(env, cq.id, "Already saved"));
  if (draft.status === "saving") return void (await tg.answerCallback(env, cq.id, "Saving…"));

  await drafts.put(env, { ...draft, status: "saving" });
  await tg.answerCallback(env, cq.id, "Saving…");

  try {
    const recordId = await dispatchToDownstreamApi(env, draft);
    await drafts.put(env, { ...draft, status: "saved" });
    await tg.editMessage(env, chatId, msg.message_id, `${summary}\n\n✅ <b>Saved</b> <code>${recordId}</code>`);
  } catch (err) {
    // Roll back to pending so the user can retry without re-sending the input.
    await drafts.put(env, { ...draft, status: "pending" });
    await tg.editMessage(env, chatId, msg.message_id, `${summary}\n\n⚠️ ${escapeHtml(errorMessage(err))}`, keyboard);
  }
  return;
}
```

::callout{title="Operational Note"}
Remember that Workers KV is eventually consistent across regions. For a single-user personal bot where callback requests typically land on the same nearby edge PoP, a KV status flag works well to catch double-taps; for high-concurrency multi-user bots requiring strict locking, swap the draft store to a **Cloudflare Durable Object** keyed by chat or draft ID.
::

## Key Takeaways

Pairing Telegram's Bot API with Cloudflare Workers creates a remarkably clean pattern for edge-native personal tooling:

- **Zero infrastructure overhead**: No polling daemon, no container host, and no database cluster to maintain.
- **Fast, resilient webhooks**: `X-Telegram-Bot-Api-Secret-Token` + `ctx.waitUntil()` keeps Telegram happy even when running multimodal AI inference.
- **Clean separation of concerns**: The Telegram client, AI normalizer, KV draft state machine, and downstream API adapter remain decoupled modules—meaning the same bot skeleton can front almost any external service without rewriting the edge workflow.
