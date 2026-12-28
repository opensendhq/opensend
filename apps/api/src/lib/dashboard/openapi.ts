import { APP_PATHS } from '#api/constants/app-paths'
import {
  DASHBOARD_API_VERSION,
  DASHBOARD_BEARER_SCHEME,
  DASHBOARD_BODY_METHODS,
  DASHBOARD_ERROR_RESPONSES,
  DASHBOARD_JSON_TYPE,
  DASHBOARD_OPENAPI_IDEMPOTENCY_DETAIL,
  DASHBOARD_OPENAPI_IDEMPOTENCY_HEADER,
  DASHBOARD_OPENAPI_REFERENCE,
  DASHBOARD_OPENAPI_VERSION,
  DASHBOARD_PATH_PARAMETER,
} from '#api/constants/dashboard'
import { DASHBOARD_IDEMPOTENCY_FIELD } from '#api/constants/dashboard-emails'
import { DOCS_PATHS } from '#api/constants/docs-paths'
import { fillPath, openApiPath } from '#api/constants/paths'
import { PRODUCT_NAME } from '#api/constants/product-config'
import {
  dashboardCommandOf,
  dashboardDocsPlaceOf,
  dashboardSdkCallOf,
  dashboardToolName,
  methodSchemaOf,
} from '#api/lib/dashboard/catalog'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type {
  DashboardJsonSchema,
  DashboardOpenApiDocument,
  DashboardOpenApiOperation,
  DashboardOpenApiParameter,
  DashboardOpenApiReach,
  DashboardOpenApiResponse,
  DashboardSplitInput,
} from '#api/types/interfaces/dashboard-surfaces'
import type { DashboardHttpMethod } from '#api/types/types/dashboard-sets'

const errorSchema = (): DashboardJsonSchema => ({
  type: 'object',
  required: ['error'],
  properties: {
    error: {
      type: 'object',
      required: ['type', 'code', 'message', 'requestId'],
      properties: {
        type: { type: 'string', description: 'The family the error belongs to.' },
        code: { type: 'string', description: 'What exactly was refused. Safe to branch on.' },
        message: { type: 'string', description: 'A sentence a developer can act on.' },
        requestId: { type: 'string', description: 'Quote this when you ask for help.' },
      },
    },
  },
})

const splitInput = (path: string, schema: DashboardJsonSchema): DashboardSplitInput => {
  const names = [...path.matchAll(DASHBOARD_PATH_PARAMETER)].map((match) => match[1] ?? '')
  const properties = Object.fromEntries(
    Object.entries(schema.properties ?? {}).filter(([name]) => !names.includes(name)),
  )
  return {
    path: names,
    restNames: Object.keys(properties),
    rest: {
      type: 'object',
      properties,
      required: (schema.required ?? []).filter((name) => !names.includes(name)),
    },
  }
}

const withoutKeys = (value: unknown, names: string[]): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries((value ?? {}) as Record<string, unknown>).filter(
      ([name]) => !names.includes(name),
    ),
  )

const failureResponses = (): Record<string, DashboardOpenApiResponse> =>
  Object.fromEntries(
    Object.entries(DASHBOARD_ERROR_RESPONSES).map(([status, description]) => [
      status,
      {
        description,
        content: { [DASHBOARD_JSON_TYPE]: { schema: { $ref: '#/components/schemas/Error' } } },
      },
    ]),
  )

const idempotencyHeaderOf = (input: DashboardJsonSchema): DashboardOpenApiParameter[] => {
  const field = input.properties?.[DASHBOARD_IDEMPOTENCY_FIELD]
  if (!field) return []
  return [
    {
      name: DASHBOARD_OPENAPI_IDEMPOTENCY_HEADER,
      in: 'header',
      required: false,
      description: DASHBOARD_OPENAPI_IDEMPOTENCY_DETAIL,
      schema: field,
    },
  ]
}

const docsOf = (method: DashboardMethod, siteUrl: string): string =>
  `${siteUrl}${fillPath(APP_PATHS.DOCS_API_METHOD, dashboardDocsPlaceOf(method))}`

const operationOf = (
  method: DashboardMethod,
  path: string,
  reach: DashboardOpenApiReach,
): DashboardOpenApiOperation => {
  const input = methodSchemaOf(method.input)
  const split = splitInput(path, input)
  const carriesBody = DASHBOARD_BODY_METHODS.includes(method.http.method)
  const required = split.rest.required ?? []
  return {
    operationId: method.name,
    tags: [method.namespace],
    summary: method.title,
    description: method.description,
    security: [{ [DASHBOARD_BEARER_SCHEME]: [] }],
    parameters: [
      ...split.path.map((name) => ({
        name,
        in: 'path',
        required: true,
        schema: input.properties?.[name] ?? { type: 'string' },
      })),
      ...(carriesBody
        ? []
        : split.restNames.map((name) => ({
            name,
            in: 'query',
            required: required.includes(name),
            schema: split.rest.properties?.[name] ?? {},
          }))),
      ...idempotencyHeaderOf(input),
    ],
    ...(carriesBody && split.restNames.length > 0
      ? {
          requestBody: {
            required: required.length > 0,
            content: {
              [DASHBOARD_JSON_TYPE]: {
                schema: split.rest,
                example: withoutKeys(method.sample, split.path),
              },
            },
          },
        }
      : {}),
    responses: {
      200: {
        description: 'The result.',
        content: { [DASHBOARD_JSON_TYPE]: { schema: methodSchemaOf(method.output) } },
      },
      ...failureResponses(),
    },
    ...(reach.siteUrl ? { externalDocs: { url: docsOf(method, reach.siteUrl) } } : {}),
    'x-scope': method.scope,
    ...(method.alsoNeeds ? { 'x-scope-also': method.alsoNeeds } : {}),
    'x-effect': method.effect,
    ...(reach.sdk ? { 'x-sdk': dashboardSdkCallOf(method) } : {}),
    ...(reach.tool
      ? { 'x-tool': dashboardToolName(method), 'x-command': dashboardCommandOf(method) }
      : {}),
  }
}

const verbOf = (method: DashboardHttpMethod): Lowercase<DashboardHttpMethod> =>
  method.toLowerCase() as Lowercase<DashboardHttpMethod>

export const dashboardOpenApi = (
  methods: readonly DashboardMethod[],
  tools: readonly DashboardMethod[],
  sdk: readonly DashboardMethod[],
  siteUrl: string | null,
): DashboardOpenApiDocument => {
  const paths: DashboardOpenApiDocument['paths'] = {}
  for (const method of methods) {
    const path = openApiPath(method.http.path)
    const reach: DashboardOpenApiReach = {
      tool: tools.includes(method),
      sdk: sdk.includes(method),
      siteUrl,
    }
    paths[path] = { ...paths[path], [verbOf(method.http.method)]: operationOf(method, path, reach) }
  }
  return {
    openapi: DASHBOARD_OPENAPI_VERSION,
    info: {
      title: `${PRODUCT_NAME} API`,
      version: DASHBOARD_API_VERSION,
      description:
        'Every method the dashboard uses, with the same checks. Send an API key as a Bearer token.',
    },
    ...(siteUrl
      ? {
          externalDocs: {
            description: DASHBOARD_OPENAPI_REFERENCE,
            url: `${siteUrl}${DOCS_PATHS.API}`,
          },
        }
      : {}),
    tags: [...new Set(methods.map((method) => method.namespace))].map((name) => ({ name })),
    paths,
    components: {
      securitySchemes: {
        [DASHBOARD_BEARER_SCHEME]: {
          type: 'http',
          scheme: DASHBOARD_BEARER_SCHEME,
          description: 'An API key from the dashboard, sent as Authorization: Bearer <key>.',
        },
      },
      schemas: { Error: errorSchema() },
    },
  }
}
