import { DOCS_GUIDE_HEADS } from '@/constants/docs-guide-heads'
import type { WebhookRawBody } from '@/types/interfaces/site-tool-webhook-signature-checker'

export const WEBHOOK_RAW_BODIES: WebhookRawBody[] = [
  {
    guides: [
      DOCS_GUIDE_HEADS.NEXTJS.slug,
      DOCS_GUIDE_HEADS.REACT_ROUTER.slug,
      DOCS_GUIDE_HEADS.SVELTEKIT.slug,
      DOCS_GUIDE_HEADS.ASTRO.slug,
      DOCS_GUIDE_HEADS.TANSTACK_START.slug,
      DOCS_GUIDE_HEADS.BUN.slug,
      DOCS_GUIDE_HEADS.DENO.slug,
      DOCS_GUIDE_HEADS.CLOUDFLARE_WORKERS.slug,
      DOCS_GUIDE_HEADS.NETLIFY.slug,
      DOCS_GUIDE_HEADS.SUPABASE.slug,
      DOCS_GUIDE_HEADS.CONVEX.slug,
    ],
    code: 'await request.text()',
  },
  { guides: [DOCS_GUIDE_HEADS.HONO.slug], code: 'await c.req.text()' },
  { guides: [DOCS_GUIDE_HEADS.NUXT.slug], code: 'await req.text()' },
  {
    guides: [DOCS_GUIDE_HEADS.EXPRESS.slug],
    code: "express.raw({ type: 'application/json' })",
  },
  {
    guides: [DOCS_GUIDE_HEADS.FASTIFY.slug],
    code: "addContentTypeParser('application/json', { parseAs: 'string' }, async (_, body) => body)",
  },
  { guides: [DOCS_GUIDE_HEADS.NESTJS.slug], code: '{ rawBody: true }' },
  { guides: [DOCS_GUIDE_HEADS.NODEJS.slug], code: 'await text(request)' },
  {
    guides: [DOCS_GUIDE_HEADS.AWS_LAMBDA.slug],
    code: "request.isBase64Encoded ? Buffer.from(body, 'base64').toString('utf8') : body",
  },
  { guides: [DOCS_GUIDE_HEADS.DJANGO.slug], code: 'request.body' },
  { guides: [DOCS_GUIDE_HEADS.FLASK.slug], code: 'request.get_data()' },
  { guides: [DOCS_GUIDE_HEADS.FASTAPI.slug], code: 'await request.body()' },
  { guides: [DOCS_GUIDE_HEADS.RAILS.slug], code: 'request.raw_post' },
  { guides: [DOCS_GUIDE_HEADS.SYMFONY.slug], code: '$request->getContent()' },
  { guides: [DOCS_GUIDE_HEADS.GO.slug], code: 'io.ReadAll(r.Body)' },
  { guides: [DOCS_GUIDE_HEADS.SPRING_BOOT.slug], code: '@RequestBody byte[] body' },
  { guides: [DOCS_GUIDE_HEADS.ASPNET_CORE.slug], code: 'new StreamReader(request.Body)' },
  { guides: [DOCS_GUIDE_HEADS.AXUM.slug], code: 'body: Bytes' },
  { guides: [DOCS_GUIDE_HEADS.PHOENIX.slug], code: 'body_reader: {ShopWeb.RawBody, :read_body, []}' },
]
