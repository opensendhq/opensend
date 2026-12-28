import {
  DASHBOARD_CALLS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_METHOD_KINDS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import type {
  DashboardDocsPlace,
  DashboardJsonSchema,
} from '#api/types/interfaces/dashboard-surfaces'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { dashboardJsonSchema } from '#api/lib/dashboard/json-schema'
import { DASHBOARD_CAMEL_HUMP } from '#api/constants/dashboard'
import { PRODUCT_SLUG } from '#api/constants/product-config'
import { API_PATHS } from '#api/constants/api-paths'
import { listOf } from '#api/lib/dashboard/schemas'
import { openApiPath } from '#api/constants/paths'
import { z } from 'zod'

export const methodCardView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.METHOD),
  name: z.string().describe('The name of the method, such as `emails.send`.'),
  namespace: z.nativeEnum({ ...DASHBOARD_NAMESPACES }).describe('The group the method belongs to.'),
  call: z.nativeEnum({ ...DASHBOARD_CALLS }).describe('What the method does within its group.'),
  kind: z
    .nativeEnum({ ...DASHBOARD_METHOD_KINDS })
    .describe('`query` for a method that only reads and is called with GET, `mutation` for every other method.'),
  title: z.string().describe('The method in a few words.'),
  description: z.string().describe('What the method does.'),
  ask: z
    .string()
    .describe('A sentence a person could say to the assistant to have it use this method. The assistant uses only the methods that have a `tool`.'),
  effect: z
    .nativeEnum({ ...DASHBOARD_EFFECTS })
    .describe('What it does to your data: `read`, `write`, `send` or `destroy`.'),
  scope: z.nativeEnum({ ...DASHBOARD_SCOPES }).describe('The permission the caller needs. A method that answers a signed-in person only says so in its description, and no key can call it.'),
  alsoNeeds: z
    .nativeEnum({ ...DASHBOARD_SCOPES })
    .nullable()
    .describe('A second permission the caller needs, or `null`.'),
  http: z
    .object({
      method: z.nativeEnum({ ...DASHBOARD_HTTP_METHODS }).describe('The HTTP verb.'),
      path: z.string().describe('The path, with each value to fill in written in braces, such as `{id}` or `{automationId}`.'),
    })
    .describe('How to call it over HTTP.'),
  tool: z
    .string()
    .nullable()
    .describe('The name of the same method as an MCP tool, or null for the few that are not tools.'),
  sample: z.record(z.string(), z.unknown()).describe('An input that works, to start from.'),
})

export const methodListInput = z.object({
  namespace: z
    .nativeEnum({ ...DASHBOARD_NAMESPACES })
    .optional()
    .describe('Only the methods of this group.'),
})

export const dashboardToolName = (method: DashboardMethod): string =>
  `${method.namespace}_${method.call}`.replace(DASHBOARD_CAMEL_HUMP, '_$1').toLowerCase()

export const dashboardKebab = (name: string): string =>
  name.replace(DASHBOARD_CAMEL_HUMP, '-$1').toLowerCase()

export const dashboardSdkCallOf = (method: DashboardMethod): string =>
  `${PRODUCT_SLUG}.${method.namespace}.${method.call}`

export const dashboardCommandOf = (method: DashboardMethod): string =>
  `${PRODUCT_SLUG} ${dashboardKebab(method.namespace)} ${dashboardKebab(method.call)}`

export const dashboardRouteOf = (method: DashboardMethod): string =>
  `${method.http.method} ${openApiPath(method.http.path)}`

export const dashboardDocsPlaceOf = (method: DashboardMethod): DashboardDocsPlace => ({
  resource: dashboardKebab(method.namespace),
  method: method.call,
})

export const methodSchemaOf = (schema: z.ZodType): DashboardJsonSchema => dashboardJsonSchema(schema)

export const methodCardOf = (
  method: DashboardMethod,
  tools: readonly DashboardMethod[],
): z.input<typeof methodCardView> => ({
  object: DASHBOARD_OBJECTS.METHOD,
  name: method.name,
  namespace: method.namespace,
  call: method.call,
  kind: method.kind,
  title: method.title,
  description: method.description,
  ask: method.ask,
  effect: method.effect,
  scope: method.scope,
  alsoNeeds: method.alsoNeeds ?? null,
  http: { method: method.http.method, path: openApiPath(method.http.path) },
  tool: tools.includes(method) ? dashboardToolName(method) : null,
  sample: { ...(method.sample as Record<string, unknown>) },
})

export const catalogMethod = (
  all: () => readonly DashboardMethod[],
  tools: () => readonly DashboardMethod[],
) =>
  defineDashboardMethod({
    namespace: DASHBOARD_NAMESPACES.METHODS,
    call: DASHBOARD_CALLS.LIST,
    title: 'List methods',
    description:
      'Everything this API can do: each method with its route, its tool name, the scope it needs and a sample input.',
    ask: 'What can you do in this workspace?',
    effect: DASHBOARD_EFFECTS.READ,
    scope: DASHBOARD_SCOPES.METHODS_READ,
    http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_METHODS },
    input: methodListInput,
    output: listOf(methodCardView),
    sample: { namespace: DASHBOARD_NAMESPACES.ACCOUNT },
    run: async (_context, input) => {
      const cards = all()
        .filter((method) => !input.namespace || method.namespace === input.namespace)
        .map((method) => methodCardOf(method, tools()))
      return { object: DASHBOARD_OBJECTS.LIST, data: cards, total: cards.length, hasMore: false }
    },
  })
