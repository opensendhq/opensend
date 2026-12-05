import {
  DASHBOARD_ACCESS_SCOPES,
  DASHBOARD_ERROR_STATUS,
  DASHBOARD_ERROR_TYPES,
  DASHBOARD_ROLE_SCOPES,
} from '#api/constants/dashboard'
import {
  DASHBOARD_DOCS_DELIVERY_EVENT,
  DASHBOARD_DOCS_EVENT_DETAILS,
  DASHBOARD_DOCS_INDENT,
  DASHBOARD_DOCS_INDEX_HEAD,
  DASHBOARD_DOCS_KIND_DETAILS,
  DASHBOARD_DOCS_METHODS_HEAD,
  DASHBOARD_DOCS_STARTERS_HEAD,
  DASHBOARD_DOCS_NO_EVENT,
  DASHBOARD_DOCS_NO_EXAMPLE,
  DASHBOARD_DOCS_RESOURCE_ORDER,
  DASHBOARD_DOCS_RESOURCES,
  DASHBOARD_DOCS_SCOPE_DETAILS,
  DASHBOARD_DOCS_SDK_CODES,
} from '#api/constants/dashboard-docs'
import { DASHBOARD_REFUSAL_DETAILS } from '#api/constants/dashboard-refusals'
import {
  DASHBOARD_ERROR_CODES,
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_WEBHOOK_EVENT_HEADER,
  DASHBOARD_WEBHOOK_OK_MAX,
  DASHBOARD_WEBHOOK_OK_MIN,
} from '#api/constants/dashboard-webhooks'
import { openApiPath } from '#api/constants/paths'
import { PRODUCT_PACKAGE } from '#api/constants/product-config'
import { valuesOf } from '#api/constants/sets'
import { dashboardToolName, methodSchemaOf } from '#api/lib/dashboard/catalog'
import {
  docsCliOf,
  docsCommandOf,
  docsCurlOf,
  docsKebab,
  docsSdkCallOf,
  docsToolCallOf,
} from '#api/lib/dashboard/docs-examples'
import { docsFieldsOf } from '#api/lib/dashboard/docs-fields'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type {
  DashboardDocsCliFacts,
  DashboardDocsDelivery,
  DashboardDocsError,
  DashboardDocsEvent,
  DashboardDocsIndex,
  DashboardDocsMethod,
  DashboardDocsMethodSummary,
  DashboardDocsReference,
  DashboardDocsRun,
  DashboardDocsScope,
  DashboardDocsSdkFacts,
} from '#api/types/interfaces/dashboard-docs'
import type {
  DashboardDocsPost,
  DashboardDocsSource,
} from '#api/types/interfaces/dashboard-docs-world'
import {
  OPENSEND_BIN,
  OPENSEND_CONFIG_FOLDER,
  OPENSEND_CONFIG_HOME_ENV,
  OPENSEND_CONFIG_NAME,
  OPENSEND_KIND_HINTS,
  OPENSEND_USAGE,
} from '@open-send/opensend/constants/cli'
import {
  OPENSEND_ERROR_CODES,
  OPENSEND_KEY_ENV,
  OPENSEND_MS_PER_SECOND,
  OPENSEND_SIGNATURE_HEADER,
  OPENSEND_SIGNATURE_TOLERANCE_S,
  OPENSEND_TIMEOUT_MS,
  OPENSEND_URL_ENV,
  OPENSEND_VERSION,
} from '@open-send/opensend/constants/client'

const pretty = (value: unknown): string => JSON.stringify(value, null, DASHBOARD_DOCS_INDENT)

const ranOf = (source: DashboardDocsSource, method: DashboardMethod): DashboardDocsRun => {
  const run = source.runs.get(method.name)
  if (!run || run.status < DASHBOARD_WEBHOOK_OK_MIN || run.status > DASHBOARD_WEBHOOK_OK_MAX) {
    throw new Error(`${DASHBOARD_DOCS_NO_EXAMPLE}: ${method.name} ${JSON.stringify(run?.body)}`)
  }
  return run
}

const summaryOf = (source: DashboardDocsSource, method: DashboardMethod): DashboardDocsMethodSummary => ({
  name: method.name,
  call: method.call,
  title: method.title,
  verb: method.http.method,
  path: openApiPath(method.http.path),
  scope: method.scope,
  effect: method.effect,
  tool: source.tools.includes(method) ? dashboardToolName(method) : null,
  command: docsCommandOf(method),
  signedIn: ranOf(source, method).signedIn,
})

const detailOf = (source: DashboardDocsSource, method: DashboardMethod): DashboardDocsMethod => {
  const input = methodSchemaOf(method.input)
  const run = ranOf(source, method)
  return {
    ...summaryOf(source, method),
    namespace: method.namespace,
    description: method.description,
    input: docsFieldsOf(input),
    output: docsFieldsOf(methodSchemaOf(method.output)),
    example: {
      curl: docsCurlOf(run.sent),
      sdk: docsSdkCallOf(method),
      cli: docsCliOf(method, input).code,
      mcp: docsToolCallOf(method, source.tools),
      response: pretty(run.body),
    },
  }
}

const scopesOf = (source: DashboardDocsSource): DashboardDocsScope[] =>
  valuesOf(DASHBOARD_SCOPES).map((scope) => ({
    id: scope,
    description: DASHBOARD_DOCS_SCOPE_DETAILS[scope],
    access: valuesOf(DASHBOARD_KEY_ACCESS).filter((level) =>
      DASHBOARD_ACCESS_SCOPES[level].includes(scope),
    ),
    roles: valuesOf(DASHBOARD_MEMBER_ROLES).filter((role) =>
      DASHBOARD_ROLE_SCOPES[role].includes(scope),
    ),
    methods: source.methods.filter((method) => method.scope === scope).map((method) => method.name),
  }))

const kindsOf = (): DashboardDocsError[] =>
  valuesOf(DASHBOARD_ERROR_CODES).map((code) => ({
    code,
    status: DASHBOARD_ERROR_STATUS[code],
    type: DASHBOARD_ERROR_TYPES[code],
    message: DASHBOARD_DOCS_KIND_DETAILS[code],
  }))

const errorsOf = (): DashboardDocsError[] =>
  valuesOf(DASHBOARD_REFUSALS).map((code) => {
    const detail = DASHBOARD_REFUSAL_DETAILS[code]
    return {
      code,
      status: DASHBOARD_ERROR_STATUS[detail.kind],
      type: DASHBOARD_ERROR_TYPES[detail.kind],
      message: detail.message,
    }
  })

const postOf = (posts: DashboardDocsPost[], type: string): DashboardDocsPost => {
  const post = posts.find((sent) => sent.headers[DASHBOARD_WEBHOOK_EVENT_HEADER] === type)
  if (!post) throw new Error(`${DASHBOARD_DOCS_NO_EVENT}: ${type}`)
  return post
}

const eventsOf = (posts: DashboardDocsPost[]): DashboardDocsEvent[] =>
  valuesOf(DASHBOARD_WEBHOOK_EVENTS).map((type) => ({
    type,
    description: DASHBOARD_DOCS_EVENT_DETAILS[type],
    payload: pretty(JSON.parse(postOf(posts, type).body)),
  }))

const deliveryOf = (source: DashboardDocsSource): DashboardDocsDelivery => {
  const post = postOf(source.posts, DASHBOARD_DOCS_DELIVERY_EVENT)
  return { headers: post.headers, body: post.body, secret: source.secret }
}

const sdkFacts = (): DashboardDocsSdkFacts => ({
  package: PRODUCT_PACKAGE,
  version: OPENSEND_VERSION,
  keyEnv: OPENSEND_KEY_ENV,
  urlEnv: OPENSEND_URL_ENV,
  timeoutSeconds: OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND,
  toleranceSeconds: OPENSEND_SIGNATURE_TOLERANCE_S,
  signatureHeader: OPENSEND_SIGNATURE_HEADER,
  codes: valuesOf(OPENSEND_ERROR_CODES).map((code) => ({
    code,
    message: DASHBOARD_DOCS_SDK_CODES[code],
  })),
})

const cliFacts = (): DashboardDocsCliFacts => ({
  bin: OPENSEND_BIN,
  usage: OPENSEND_USAGE.join('\n'),
  configHomeEnv: OPENSEND_CONFIG_HOME_ENV,
  configFolder: OPENSEND_CONFIG_FOLDER,
  configName: OPENSEND_CONFIG_NAME,
  kinds: Object.entries(OPENSEND_KIND_HINTS).map(([kind, hint]) => ({ kind, hint })),
})

export const docsResourceId = (namespace: string): string => docsKebab(namespace)

export const docsReferenceOf = (source: DashboardDocsSource): DashboardDocsReference => {
  const inside = (namespace: string): DashboardMethod[] =>
    source.methods.filter((method) => method.namespace === namespace)
  const index: DashboardDocsIndex = {
    resources: DASHBOARD_DOCS_RESOURCE_ORDER.map((namespace) => ({
      id: docsResourceId(namespace),
      namespace,
      ...DASHBOARD_DOCS_RESOURCES[namespace],
      methods: inside(namespace).map((method) => summaryOf(source, method)),
    })),
    scopes: scopesOf(source),
    kinds: kindsOf(),
    errors: errorsOf(),
    events: eventsOf(source.posts),
    delivery: deliveryOf(source),
    sdk: sdkFacts(),
    cli: cliFacts(),
    snippets: source.snippets,
  }
  return {
    index,
    methods: Object.fromEntries(
      DASHBOARD_DOCS_RESOURCE_ORDER.map((namespace) => [
        docsResourceId(namespace),
        inside(namespace).map((method) => detailOf(source, method)),
      ]),
    ),
    starters: source.starters,
  }
}

export const docsIndexFile = (reference: DashboardDocsReference): string =>
  `${DASHBOARD_DOCS_INDEX_HEAD.join('\n')}${pretty(reference.index)}\n`

export const docsMethodsFile = (reference: DashboardDocsReference): string =>
  `${DASHBOARD_DOCS_METHODS_HEAD.join('\n')}${pretty(reference.methods)}\n`

export const docsStartersFile = (reference: DashboardDocsReference): string =>
  `${DASHBOARD_DOCS_STARTERS_HEAD.join('\n')}${pretty(reference.starters)}\n`
