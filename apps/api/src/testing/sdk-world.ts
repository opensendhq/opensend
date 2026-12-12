import { DASHBOARD_DOCS_API_URL } from '#api/constants/dashboard-docs-world'
import { DASHBOARD_WEBHOOK_SIGNATURE_HEADER } from '#api/constants/dashboard-webhooks'
import { PRODUCT_SLUG } from '#api/constants/product-config'
import {
  SDK_SIGNATURE_TIME,
  SDK_WORLD_BODYLESS,
  SDK_WORLD_HOST,
  SDK_WORLD_NOT_READY,
} from '#api/constants/sdk-languages'
import { SDK_PATHS } from '#api/constants/sdk-paths'
import { sdkModel } from '#api/lib/sdk-languages/model'
import { webhookSignature } from '#api/lib/dashboard/webhook-delivery'
import { docsWorld, docsWorldFor } from '#api/testing/docs-world'
import type {
  DashboardDocsExample,
  DashboardDocsReference,
} from '#api/types/interfaces/dashboard-docs'
import type { DashboardDocsWorld } from '#api/types/interfaces/dashboard-docs-world'
import type {
  SdkPlan,
  SdkPlanSnippet,
  SdkWorld,
  SdkWorldAsk,
} from '#api/types/interfaces/sdk-languages'

export const sdkWorldServer = (): SdkWorld => {
  let world: DashboardDocsWorld | null = null
  const server = Bun.serve({
    hostname: SDK_WORLD_HOST,
    port: 0,
    fetch: async (request) => {
      const url = new URL(request.url)
      if (url.pathname === SDK_PATHS.WORLD) {
        const ask = (await request.json()) as SdkWorldAsk
        world = ask.method ? await docsWorldFor(ask.method) : await docsWorld()
        return Response.json({ key: world.key })
      }
      if (world === null) return new Response(null, { status: SDK_WORLD_NOT_READY })
      const body = SDK_WORLD_BODYLESS.includes(request.method) ? undefined : await request.text()
      return world.through(false)(`${DASHBOARD_DOCS_API_URL}${url.pathname}${url.search}`, {
        method: request.method,
        headers: request.headers,
        body,
      })
    },
  })
  return {
    url: `http://${SDK_WORLD_HOST}:${server.port}`,
    stop: () => {
      server.stop(true)
    },
  }
}

export const sdkPlanOf = async (
  reference: DashboardDocsReference,
  exampleOf: (example: DashboardDocsExample) => string | null,
  snippets: SdkPlanSnippet[],
): Promise<SdkPlan> => {
  const documented = Object.values(reference.methods).flat()
  const { body, secret, headers } = reference.index.delivery
  const printed = headers[DASHBOARD_WEBHOOK_SIGNATURE_HEADER] ?? ''
  return {
    control: SDK_PATHS.WORLD,
    client: PRODUCT_SLUG,
    methods: sdkModel().methods.map((method) => {
      const page = documented.find((entry) => entry.name === method.name)
      if (!page) throw new Error(`${method.name} has no page in the docs reference`)
      return {
        name: method.name,
        namespace: method.namespace,
        call: method.call,
        idFirst: method.idFirst,
        idOnly: method.idOnly,
        sample: method.sample,
        expected: JSON.parse(page.example.response),
        example: exampleOf(page.example),
      }
    }),
    snippets,
    delivery: {
      body,
      secret,
      printed,
      printedAt: Number(SDK_SIGNATURE_TIME.exec(printed)?.[1] ?? 0),
      fresh: await webhookSignature(secret, body, Date.now()),
    },
  }
}
