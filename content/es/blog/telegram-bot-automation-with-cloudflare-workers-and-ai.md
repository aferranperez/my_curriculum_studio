---
title: Cómo construir un bot de Telegram serverless con Cloudflare Workers, KV y Workers AI
description: Arquitectura de un bot interactivo de Telegram ejecutándose por completo en Cloudflare Workers — seguridad del webhook, ejecución asíncrona con ctx.waitUntil, extracción multimodal con Workers AI y flujos interactivos con KV.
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

Las aplicaciones de mensajería son una interfaz sorprendentemente práctica para automatizaciones personales. En lugar de diseñar y mantener una app móvil solo para capturar registros estructurados desde fotos o notas rápidas de texto, **Telegram** ya ofrece interfaz de chat, subida de imágenes, botones interactivos y notificaciones push — mientras que **Cloudflare Workers** ejecuta todo el webhook, la inferencia de IA y la máquina de estados en el edge sin servidores que mantener.

Este artículo recorre la arquitectura y los patrones clave de código de un bot de Telegram serverless construido en TypeScript sobre Cloudflare Workers, **Workers AI** y **Workers KV**, actuando como capa interactiva de captura y confirmación delante de cualquier API REST downstream.

## Arquitectura en el Edge y Bindings de Wrangler

Todo el backend consiste en un único Cloudflare Worker conectado a dos bindings nativos declarados en `wrangler.jsonc`:

- **Workers AI (`AI`)**: Ejecuta un modelo multimodal de visión y texto (`@cf/meta/llama-4-scout-17b-16e-instruct`) para extraer payloads JSON estructurados a partir de mensajes en lenguaje natural o fotos subidas al chat.
- **Workers KV (`KV`)**: Almacena borradores interactivos temporales (con expiración automática mediante TTL) y cachea metadatos de referencia del servicio destino para que la interacción en Telegram sea ágil.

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

Todas las credenciales sensibles (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `ALLOWED_CHAT_IDS` y el token de la API downstream) se guardan exclusivamente mediante `wrangler secret put`, nunca en archivos del repositorio.

## Seguridad del Webhook y Procesamiento No Bloqueante

Uno de los errores más frecuentes al trabajar con webhooks de Telegram es dejar que tareas lentas (descargar imágenes, ejecutar inferencia de IA o llamar a APIs externas) bloqueen la respuesta HTTP. Si Telegram no recibe un `200 OK` rápido, asume que la entrega falló y reintenta el mismo update varias veces.

Cloudflare Workers resuelve esto con `ctx.waitUntil()`: validamos la cabecera secreta compartida, respondemos `200 OK` al instante y delegamos el procesamiento real en segundo plano.

```ts
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "POST" && url.pathname === "/telegram") {
      if (request.headers.get("X-Telegram-Bot-Api-Secret-Token") !== env.TELEGRAM_WEBHOOK_SECRET) {
        return new Response("forbidden", { status: 403 });
      }

      const update = (await request.json()) as TgUpdate;
      // Respondemos a Telegram de inmediato para evitar reintentos durante la inferencia.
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

Dentro de `handleMessage` y `handleCallback`, una segunda capa de autorización comprueba `msg.chat.id` contra la lista blanca `ALLOWED_CHAT_IDS` para rechazar cualquier chat no autorizado aunque alguien encuentre el usuario del bot.

::callout{title="Consejo de Seguridad"}
Combina siempre la validación de `X-Telegram-Bot-Api-Secret-Token` (que demuestra que la petición HTTP viene de Telegram) con la lista blanca `ALLOWED_CHAT_IDS` (que demuestra que el mensaje proviene de un chat autorizado). Ninguna de las dos comprobaciones basta por sí sola en un bot privado.
::

## Cliente de Telegram Bot API sin Dependencias

En lugar de meter un framework pesado de bots dentro del isolate de Workers, la integración con Telegram es un wrapper tipado sobre `fetch` (~80 líneas) para enviar mensajes, editar mensajes existentes, responder callbacks, enviar acciones de escritura y descargar archivos binarios:

```ts
async function call<T = unknown>(env: Env, method: string, payload: unknown): Promise<T> {
  const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const body = (await res.json()) as { ok: boolean; result: T; description?: string };
  if (!body.ok) {
    // Re-renderizar el mismo contenido no es un error real durante ediciones interactivas.
    if (body.description?.includes("message is not modified")) return undefined as T;
    throw new Error(`Telegram ${method}: ${body.description}`);
  }
  return body.result;
}
```

Dos detalles pequeños marcan una gran diferencia en el uso diario:

1. **Edición de mensajes en el sitio**: cuando el usuario envía una foto o un texto, el bot responde de inmediato con `"🔎 Analyzing…"` y guarda ese `message_id`. Todos los pasos siguientes —vista previa del borrador, selección de categoría, confirmación o error— editan el mismo mensaje con `editMessageText`, manteniendo el chat limpio.
2. **Selección inteligente de resolución**: Telegram entrega cada foto como un arreglo de tamaños (`PhotoSize`). Elegir la resolución más grande que no supere `1600px` mantiene el texto legible para OCR reduciendo transferencia y consumo de tokens de visión:

```ts
export function pickPhoto(photos: TgPhotoSize[]): TgPhotoSize {
  const sorted = [...photos].sort((a, b) => a.width * a.height - b.width * b.height);
  const fit = sorted.filter((p) => Math.max(p.width, p.height) <= 1600);
  return fit.length ? fit[fit.length - 1] : sorted[0];
}
```

La descarga de archivos sigue un flujo de dos pasos en la Bot API: se llama a `getFile` con el `file_id` para obtener `file_path`, y después se descarga el binario desde `https://api.telegram.org/file/bot<TOKEN>/<file_path>` como `ArrayBuffer`.

## Extracción Multimodal con Workers AI

Cuando el Worker ya tiene el texto y/o los bytes de la imagen, invoca **Workers AI** con un esquema JSON estricto (`response_format: { type: "json_schema" }`) y temperatura baja (`0.1`) para recibir campos estructurados y predecibles.

Como `String.fromCharCode(...bytes)` puede provocar desbordamiento de pila en V8 con fotos grandes, la conversión a Base64 procesa el `ArrayBuffer` en bloques de `32 KB`:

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

Incluso con `json_schema`, los datos reales pueden venir con sorpresas: bloques envueltos en Markdown o importes con distintos formatos regionales (`"1.234,56"` frente a `"1,234.56"`). Pasar la respuesta por un paso defensivo (`parseJsonLoose` + normalizador) garantiza valores seguros antes de tocar el estado de la aplicación.

## Borradores Human-in-the-Loop con KV y Teclados Inline

Enviar a ciegas una extracción de IA directamente contra una API downstream termina produciendo registros erróneos. En su lugar, cada extracción crea un **Draft** en **Workers KV** con TTL de 3 días (`expirationTtl: 3 * 24 * 60 * 60`) y muestra una vista previa interactiva en Telegram mediante Inline Keyboards.

Como Telegram limita `callback_data` a **64 bytes**, las acciones se codifican en un formato compacto separado por dos puntos (`<acción>:<draftId>:<arg>`), usando un ID aleatorio de 10 caracteres generado con Web Crypto (`crypto.getRandomValues`):

```ts
export const drafts = {
  get: (env: Env, id: string) => env.KV.get<Draft>(`draft:${id}`, "json"),
  put: (env: Env, d: Draft) =>
    env.KV.put(`draft:${d.id}`, JSON.stringify(d), { expirationTtl: 3 * 24 * 60 * 60 }),
  delete: (env: Env, id: string) => env.KV.delete(`draft:${id}`),
};
```

Desde ese mismo mensaje, el usuario puede:
- Pulsar **Account** o **Category** para abrir un teclado paginado (`cat:<id>:<página>`) y corregir cualquier campo inferido.
- Invertir el signo o **Descartar** (`no:<id>`) eliminando la clave de KV al instante.
- Pulsar **Confirmar** (`ok:<id>`) para enviar el payload validado al servicio downstream.

### Evitar Escrituras Duplicadas por Doble Pulsación

En conexiones móviles es muy habitual pulsar dos veces el botón de confirmación. Antes de invocar la API destino, el handler transiciona el estado del borrador en KV de `"pending"` a `"saving"`, bloqueando envíos duplicados y haciendo rollback a `"pending"` si la API remota devuelve error para poder reintentar sin reenviar la foto:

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
    // Volvemos a pending para permitir reintentar sin reenviar la entrada original.
    await drafts.put(env, { ...draft, status: "pending" });
    await tg.editMessage(env, chatId, msg.message_id, `${summary}\n\n⚠️ ${escapeHtml(errorMessage(err))}`, keyboard);
  }
  return;
}
```

::callout{title="Nota Operativa"}
Workers KV ofrece consistencia eventual entre regiones. Para un bot personal de un único usuario donde las pulsaciones suelen entrar por el mismo PoP cercano, el estado en KV captura bien las dobles pulsaciones; si se construyera un bot multiusuario con alta concurrencia y necesidad de bloqueo estricto, convendría mover el estado del borrador a un **Cloudflare Durable Object** indexado por chat o draft ID.
::

## Conclusiones

Combinar la Bot API de Telegram con Cloudflare Workers ofrece un patrón muy limpio para construir herramientas personales en el edge:

- **Cero mantenimiento de infraestructura**: sin demonios de polling, sin contenedores ni servidores de base de datos.
- **Webhooks rápidos y resilientes**: `X-Telegram-Bot-Api-Secret-Token` junto a `ctx.waitUntil()` evita reintentos de Telegram incluso ejecutando modelos de visión.
- **Separación clara de responsabilidades**: el cliente de Telegram, el normalizador de IA, la máquina de estados en KV y el adaptador hacia la API destino quedan desacoplados, permitiendo reutilizar el mismo esqueleto delante de prácticamente cualquier servicio externo.
