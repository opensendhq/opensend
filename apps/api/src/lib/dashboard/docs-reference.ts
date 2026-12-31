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
  DASHBOARD_DOCS_FACTS_HEAD,
  DASHBOARD_DOCS_INDEX_HEAD,
  DASHBOARD_DOCS_OBJECT_START,
  DASHBOARD_DOCS_RESOURCES_HEAD,
  DASHBOARD_DOCS_KIND_DETAILS,
  DASHBOARD_DOCS_STARTERS_HEAD,
  DASHBOARD_DOCS_NO_EVENT,
  DASHBOARD_DOCS_NO_EXAMPLE,
  DASHBOARD_DOCS_RESOURCE_ORDER,
  DASHBOARD_DOCS_RESOURCES,
  DASHBOARD_DOCS_SCOPE_DETAILS,
  DASHBOARD_DOCS_SDK_CODES,
} from '#api/constants/dashboard-docs'
import { DASHBOARD_CLI_SESSIONS_HEAD } from '#api/constants/dashboard-cli-sessions'
import { DASHBOARD_DOCS_MOVES_HEAD } from '#api/constants/dashboard-docs-moves'
import { DASHBOARD_DOCS_STACKS_HEAD } from '#api/constants/dashboard-docs-stacks'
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
import {
  PRODUCT_LARAVEL_NAMESPACE,
  PRODUCT_LARAVEL_PACKAGE,
  PRODUCT_PACKAGE,
} from '#api/constants/product-config'
import {
  SDK_LARAVEL_CONFIG_TAG,
  SDK_LARAVEL_FRAMEWORKS,
  SDK_LARAVEL_MAILER,
  SDK_LARAVEL_SECRET_ENV,
  SDK_LARAVEL_VERSION,
  SDK_LARAVEL_WEBHOOK_PATH,
} from '#api/constants/sdk-laravel'
import { SDK_PHP_FLOOR } from '#api/constants/sdk-php'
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
import { dotnetLanguage } from '#api/lib/sdk-languages/dotnet'
import { goLanguage } from '#api/lib/sdk-languages/go'
import { javaLanguage } from '#api/lib/sdk-languages/java'
import { sdkLanguageFacts } from '#api/lib/sdk-languages/languages'
import { sdkMethodOf, sdkModel } from '#api/lib/sdk-languages/model'
import { phpLanguage } from '#api/lib/sdk-languages/php'
import { pythonLanguage } from '#api/lib/sdk-languages/python'
import { rubyLanguage } from '#api/lib/sdk-languages/ruby'
import { rustLanguage } from '#api/lib/sdk-languages/rust'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type { DashboardCliPrint } from '#api/types/interfaces/dashboard-cli-sessions'
import type {
  DashboardDocsCliFacts,
  DashboardDocsLaravelFacts,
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
import type { DashboardDocsStackPrint } from '#api/types/interfaces/dashboard-docs-stacks'
import type {
  DashboardDocsPost,
  DashboardDocsSource,
} from '#api/types/interfaces/dashboard-docs-world'
import {
  CLI_BIN,
  CLI_CONFIG_FOLDER,
  CLI_CONFIG_HOME_ENV,
  CLI_CONFIG_NAME,
  CLI_DEFAULT_PROFILE,
  CLI_DOCS_COLUMNS,
  CLI_KIND_HINTS,
  CLI_PACKAGE,
  CLI_VERSION,
} from '@open-send/cli/constants/cli'
import { CLI_EXIT_LINES, CLI_GLOBAL_FLAG_LINES } from '@open-send/cli/constants/cli-copy'
import { CLI_MCP_CLIENTS, CLI_MCP_SERVE_ARGS } from '@open-send/cli/constants/cli-mcp'
import { topUsageText } from '@open-send/cli/help'
import {
  OPENSEND_ERROR_CODES,
  OPENSEND_KEY_ENV,
  OPENSEND_MS_PER_SECOND,
  OPENSEND_SIGNATURE_HEADER,
  OPENSEND_SIGNATURE_TOLERANCE_S,
  OPENSEND_TIMEOUT_MS,
  OPENSEND_URL_ENV,
  OPENSEND_VERSION,
} from '@open-send/sdk/constants/client'
import { DASHBOARD_SDK_NODE_FLOOR } from '#api/constants/dashboard-sdk'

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
  alsoNeeds: method.alsoNeeds ?? null,
  effect: method.effect,
  tool: source.tools.includes(method) ? dashboardToolName(method) : null,
  command: source.tools.includes(method) ? docsCommandOf(method) : null,
  sdk: !method.person,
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
      sdk: method.person ? null : docsSdkCallOf(method),
      python: method.person ? null : pythonLanguage.example(sdkMethodOf(method)),
      ruby: method.person ? null : rubyLanguage.example(sdkMethodOf(method)),
      go: method.person ? null : goLanguage.example(sdkMethodOf(method)),
      php: method.person ? null : phpLanguage.example(sdkMethodOf(method)),
      java: method.person ? null : javaLanguage.example(sdkMethodOf(method)),
      dotnet: method.person ? null : dotnetLanguage.example(sdkMethodOf(method)),
      rust: method.person ? null : rustLanguage.example(sdkMethodOf(method)),
      cli: source.tools.includes(method) ? docsCliOf(method, input).code : null,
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
  node: DASHBOARD_SDK_NODE_FLOOR,
  keyEnv: OPENSEND_KEY_ENV,
  urlEnv: OPENSEND_URL_ENV,
  timeoutSeconds: OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND,
  toleranceSeconds: OPENSEND_SIGNATURE_TOLERANCE_S,
  signatureHeader: OPENSEND_SIGNATURE_HEADER,
  keyed: sdkModel()
    .methods.filter((method) => method.idempotent)
    .map((method) => method.name),
  codes: valuesOf(OPENSEND_ERROR_CODES).map((code) => ({
    code,
    message: DASHBOARD_DOCS_SDK_CODES[code],
  })),
})

const laravelFacts = (): DashboardDocsLaravelFacts => ({
  package: PRODUCT_LARAVEL_PACKAGE,
  module: PRODUCT_LARAVEL_NAMESPACE,
  version: SDK_LARAVEL_VERSION,
  floor: SDK_PHP_FLOOR,
  frameworks: SDK_LARAVEL_FRAMEWORKS,
  mailer: SDK_LARAVEL_MAILER,
  configTag: SDK_LARAVEL_CONFIG_TAG,
  keyEnv: OPENSEND_KEY_ENV,
  urlEnv: OPENSEND_URL_ENV,
  secretEnv: SDK_LARAVEL_SECRET_ENV,
  webhookPath: SDK_LARAVEL_WEBHOOK_PATH,
  timeoutSeconds: OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND,
  toleranceSeconds: OPENSEND_SIGNATURE_TOLERANCE_S,
  signatureHeader: OPENSEND_SIGNATURE_HEADER,
})

export const docsCliFacts = (): DashboardDocsCliFacts => ({
  bin: CLI_BIN,
  package: CLI_PACKAGE,
  version: CLI_VERSION,
  usage: topUsageText(CLI_DOCS_COLUMNS),
  configHomeEnv: CLI_CONFIG_HOME_ENV,
  configFolder: CLI_CONFIG_FOLDER,
  configName: CLI_CONFIG_NAME,
  defaultProfile: CLI_DEFAULT_PROFILE,
  mcpServe: [CLI_BIN, ...CLI_MCP_SERVE_ARGS].join(' '),
  kinds: Object.entries(CLI_KIND_HINTS).map(([kind, hint]) => ({ kind, hint })),
  flags: CLI_GLOBAL_FLAG_LINES,
  exits: CLI_EXIT_LINES,
  clients: CLI_MCP_CLIENTS.map((client) => ({
    id: client.id,
    typed: client.aliases[0] ?? client.id,
    name: client.name,
    how: client.how,
    config: client.config(CLI_BIN, CLI_BIN, CLI_MCP_SERVE_ARGS),
  })),
})

export const docsResourceId = (namespace: string): string => docsKebab(namespace)

export const docsReferenceOf = (source: DashboardDocsSource): DashboardDocsReference => {
  const inside = (namespace: string): DashboardMethod[] =>
    source.methods.filter((method) => method.namespace === namespace)
  const scopes = scopesOf(source)
  const kinds = kindsOf()
  const errors = errorsOf()
  const events = eventsOf(source.posts)
  const index: DashboardDocsIndex = {
    resources: DASHBOARD_DOCS_RESOURCE_ORDER.map((namespace) => ({
      id: docsResourceId(namespace),
      namespace,
      ...DASHBOARD_DOCS_RESOURCES[namespace],
      methods: inside(namespace).map((method) => summaryOf(source, method)),
    })),
    scopes,
    kinds,
    errors,
    events,
    delivery: deliveryOf(source),
    sdk: sdkFacts(),
    languages: sdkLanguageFacts(),
    laravel: laravelFacts(),
    cli: docsCliFacts(),
    counts: {
      scopes: scopes.length,
      kinds: kinds.length,
      errors: errors.length,
      events: events.length,
    },
    setups: {
      python: source.snippets.pythonSetup,
      ruby: source.snippets.rubySetup,
      go: source.snippets.goSetup,
      php: source.snippets.phpSetup,
      java: source.snippets.javaSetup,
      dotnet: source.snippets.dotnetSetup,
      rust: source.snippets.rustSetup,
    },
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
    hosted: source.methods
      .filter(({ name }) => source.hosted.has(name))
      .map((method) => detailOf({ ...source, runs: source.hosted }, method)),
    starters: source.starters,
  }
}

export const docsIndexFile = ({ index }: DashboardDocsReference): string => {
  const { scopes, kinds, errors, events, delivery, snippets } = index
  const rest = pretty({ scopes, kinds, errors, events, delivery, snippets })
  return `${DASHBOARD_DOCS_INDEX_HEAD.join('\n')}${rest.slice(DASHBOARD_DOCS_OBJECT_START.length)}\n`
}

export const docsResourcesFile = ({ index }: DashboardDocsReference): string =>
  `${DASHBOARD_DOCS_RESOURCES_HEAD.join('\n')}${pretty(index.resources)}\n`

export const docsFactsFile = ({ index }: DashboardDocsReference): string => {
  const { sdk, languages, laravel, cli, counts, setups } = index
  return `${DASHBOARD_DOCS_FACTS_HEAD.join('\n')}${pretty({ sdk, languages, laravel, cli, counts, setups })}\n`
}

export const docsStartersFile = (reference: DashboardDocsReference): string =>
  `${DASHBOARD_DOCS_STARTERS_HEAD.join('\n')}${pretty(reference.starters)}\n`

export const docsMovesFile = (moves: Record<string, string>): string =>
  `${DASHBOARD_DOCS_MOVES_HEAD}${pretty(moves)}\n`

export const docsStacksFile = (stacks: Record<string, DashboardDocsStackPrint>): string =>
  `${DASHBOARD_DOCS_STACKS_HEAD.join('\n')}${pretty(stacks)}\n`

export const cliSessionsFile = (sessions: Record<string, DashboardCliPrint>): string =>
  `${DASHBOARD_CLI_SESSIONS_HEAD.join('\n')}${pretty(sessions)}\n`
