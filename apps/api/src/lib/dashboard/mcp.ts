import { APP_PATHS } from '#api/constants/app-paths'
import {
  DASHBOARD_API_VERSION,
  DASHBOARD_EFFECT_HINTS,
  DASHBOARD_INTERNAL_MESSAGE,
  DASHBOARD_LOG_SCOPE,
  DASHBOARD_MCP_CHECKED,
  DASHBOARD_MCP_ADDRESS_FIELD,
  DASHBOARD_MCP_CHECK_KEY,
  DASHBOARD_MCP_DOCS_KEY,
  DASHBOARD_MCP_EFFECT_KEY,
  DASHBOARD_MCP_HTTP_KEY,
  DASHBOARD_MCP_INSTRUCTIONS,
  DASHBOARD_MCP_METHOD_KEY,
  DASHBOARD_MCP_NOTIFICATION_PREFIX,
  DASHBOARD_MCP_VERSIONS,
  DASHBOARD_REPLACE_HINTS,
  DASHBOARD_REPLACING_VERBS,
  DASHBOARD_RPC_VERSION,
  dashboardMcpDocsLine,
  dashboardMcpIcons,
} from '#api/constants/dashboard'
import {
  DASHBOARD_EFFECTS,
  DASHBOARD_ERROR_CODES,
  DASHBOARD_RPC_CODES,
  DASHBOARD_RPC_METHODS,
} from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { PRODUCT_NAME, PRODUCT_SLUG } from '#api/constants/product-config'
import {
  dashboardDocsPlaceOf,
  dashboardRouteOf,
  dashboardToolName,
} from '#api/lib/dashboard/catalog'
import {
  DashboardError,
  dashboardErrorOf,
  dashboardFaultOf,
  invalidBecause,
} from '#api/lib/dashboard/errors'
import { checkedInput, permits, runDashboardMethod } from '#api/lib/dashboard/method'
import { toolFieldsOf, toolSchemaOf, withheldFrom } from '#api/lib/dashboard/tool-schema'
import { createLog } from '#api/lib/log'
import type { DashboardContext, DashboardMethod } from '#api/types/interfaces/dashboard'
import type {
  DashboardMcpStart,
  DashboardRpcAnswer,
  DashboardRpcMessage,
  DashboardTool,
  DashboardToolCall,
  DashboardToolFailure,
  DashboardToolFault,
  DashboardToolHints,
  DashboardToolResult,
} from '#api/types/interfaces/dashboard-surfaces'
import type { DashboardRpcCode } from '#api/types/types/dashboard-sets'

const log = createLog(DASHBOARD_LOG_SCOPE)

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const idOf = (message: DashboardRpcMessage): string | number | null =>
  typeof message.id === 'string' || typeof message.id === 'number' ? message.id : null

const fault = (
  id: string | number | null,
  code: DashboardRpcCode,
  message: string,
): DashboardRpcAnswer => ({ jsonrpc: DASHBOARD_RPC_VERSION, id, error: { code, message } })

const done = (id: string | number | null, result: unknown): DashboardRpcAnswer => ({
  jsonrpc: DASHBOARD_RPC_VERSION,
  id,
  result,
})

export const dashboardRpcParseFault = (): DashboardRpcAnswer =>
  fault(null, DASHBOARD_RPC_CODES.PARSE_ERROR, 'The body is not valid JSON.')

export const dashboardRpcBatchFault = (message: string): DashboardRpcAnswer =>
  fault(null, DASHBOARD_RPC_CODES.INVALID_REQUEST, message)

export const dashboardRpcVersionFault = (asked: string): DashboardRpcAnswer =>
  fault(
    null,
    DASHBOARD_RPC_CODES.INVALID_REQUEST,
    `This server does not speak MCP ${asked}. It speaks ${DASHBOARD_MCP_VERSIONS.join(', ')}.`,
  )

export const dashboardToolHintsOf = (method: DashboardMethod): DashboardToolHints => ({
  ...(method.effect === DASHBOARD_EFFECTS.WRITE &&
  DASHBOARD_REPLACING_VERBS.includes(method.http.method)
    ? DASHBOARD_REPLACE_HINTS
    : DASHBOARD_EFFECT_HINTS[method.effect]),
  ...method.hints,
})

const toolDocsOf = (method: DashboardMethod, siteUrl: string): string =>
  `${siteUrl}${fillPath(APP_PATHS.DOCS_MCP_METHOD, dashboardDocsPlaceOf(method))}`

const toolDescriptionOf = (method: DashboardMethod, siteUrl: string | null): string => {
  const description = method.asTool?.description ?? method.description
  return siteUrl && DASHBOARD_MCP_ADDRESS_FIELD in toolFieldsOf(method)
    ? `${description} ${dashboardMcpDocsLine(toolDocsOf(method, siteUrl))}`
    : description
}

const toolMetaOf = (method: DashboardMethod, siteUrl: string | null): Record<string, string> => ({
  [DASHBOARD_MCP_METHOD_KEY]: method.name,
  [DASHBOARD_MCP_EFFECT_KEY]: method.effect,
  [DASHBOARD_MCP_HTTP_KEY]: dashboardRouteOf(method),
  ...(siteUrl ? { [DASHBOARD_MCP_DOCS_KEY]: toolDocsOf(method, siteUrl) } : {}),
})

const described = new WeakMap<DashboardMethod, Map<string | null, DashboardTool>>()

const toolMade = (method: DashboardMethod, siteUrl: string | null): DashboardTool => {
  const hints = dashboardToolHintsOf(method)
  return {
    name: dashboardToolName(method),
    title: method.title,
    description: toolDescriptionOf(method, siteUrl),
    inputSchema: toolSchemaOf(method),
    annotations: {
      title: method.title,
      readOnlyHint: hints.readOnly,
      destructiveHint: hints.destructive ?? !hints.readOnly,
      idempotentHint: hints.idempotent,
      openWorldHint: hints.openWorld,
    },
    _meta: toolMetaOf(method, siteUrl),
  }
}

export const dashboardToolOf = (method: DashboardMethod, siteUrl: string | null): DashboardTool => {
  const known = described.get(method) ?? new Map<string | null, DashboardTool>()
  const tool = known.get(siteUrl) ?? toolMade(method, siteUrl)
  known.set(siteUrl, tool)
  described.set(method, known)
  return tool
}

const offeredTo = (
  methods: readonly DashboardMethod[],
  context: DashboardContext,
): readonly DashboardMethod[] =>
  methods.filter((method) => permits(context.actor.scopes, method))

const started = (params: unknown, siteUrl: string | null): unknown => {
  const asked = isRecord(params) ? (params as DashboardMcpStart).protocolVersion : undefined
  const [latest] = DASHBOARD_MCP_VERSIONS
  return {
    protocolVersion:
      typeof asked === 'string' && DASHBOARD_MCP_VERSIONS.includes(asked) ? asked : latest,
    capabilities: {
      tools: { listChanged: false },
      experimental: { [DASHBOARD_MCP_CHECK_KEY]: {} },
    },
    serverInfo: {
      name: PRODUCT_SLUG,
      title: PRODUCT_NAME,
      version: DASHBOARD_API_VERSION,
      ...(siteUrl ? { websiteUrl: siteUrl, icons: dashboardMcpIcons(siteUrl) } : {}),
    },
    instructions: DASHBOARD_MCP_INSTRUCTIONS,
  }
}

const allowedAsTool = async (
  method: DashboardMethod,
  context: DashboardContext,
  raw: unknown,
): Promise<void> => {
  if (!permits(context.actor.scopes, method)) return
  const input = method.input.safeParse(raw)
  if (!input.success) return
  const withheld = withheldFrom(method, input.data)
  if (withheld) throw invalidBecause(withheld)
  await method.asToolCheck?.(context, input.data)
}

const toolFaultOf = (method: DashboardMethod, error: DashboardError): DashboardToolFault => ({
  ...dashboardFaultOf(error),
  message: (method.asTool?.rewrites ?? []).reduce(
    (text, { from, to }) => text.replace(from, to),
    error.message,
  ),
})

const called = async (
  method: DashboardMethod,
  context: DashboardContext,
  call: DashboardToolCall,
): Promise<DashboardToolResult> => {
  const input = call.arguments ?? {}
  try {
    await allowedAsTool(method, context, input)
    if (isRecord(call._meta) && call._meta[DASHBOARD_MCP_CHECK_KEY] === true) {
      const checked = checkedInput(method, context, input)
      const preview = await method.asToolPreview?.({ ...context, asTool: true }, checked)
      return {
        content: [{ type: 'text', text: DASHBOARD_MCP_CHECKED }],
        ...(preview ? { structuredContent: preview } : {}),
        isError: false,
      }
    }
    const result = await runDashboardMethod(method, { ...context, asTool: true }, input)
    return {
      content: [{ type: 'text', text: JSON.stringify(result) }],
      structuredContent: result,
      isError: false,
    }
  } catch (cause) {
    const error = dashboardErrorOf(cause)
    if (error.kind === DASHBOARD_ERROR_CODES.INTERNAL_ERROR) throw cause
    const failure: DashboardToolFailure = { error: toolFaultOf(method, error) }
    return {
      content: [{ type: 'text', text: `${error.code}: ${failure.error.message}` }],
      structuredContent: failure,
      isError: true,
    }
  }
}

export const dashboardRpcAnswer = async (
  methods: readonly DashboardMethod[],
  context: DashboardContext,
  raw: unknown,
): Promise<DashboardRpcAnswer | null> => {
  if (!isRecord(raw)) {
    return fault(null, DASHBOARD_RPC_CODES.INVALID_REQUEST, 'A request is one JSON object.')
  }
  const message: DashboardRpcMessage = raw
  const id = idOf(message)
  if (message.jsonrpc !== DASHBOARD_RPC_VERSION || typeof message.method !== 'string') {
    return fault(id, DASHBOARD_RPC_CODES.INVALID_REQUEST, 'Send jsonrpc "2.0" and a method name.')
  }
  if (message.id === undefined || message.method.startsWith(DASHBOARD_MCP_NOTIFICATION_PREFIX)) {
    return null
  }
  if (message.method === DASHBOARD_RPC_METHODS.INITIALIZE) {
    return done(id, started(message.params, context.ports.siteUrl))
  }
  if (message.method === DASHBOARD_RPC_METHODS.PING) return done(id, {})
  if (message.method === DASHBOARD_RPC_METHODS.TOOLS_LIST) {
    const siteUrl = context.ports.siteUrl
    return done(id, {
      tools: offeredTo(methods, context).map((method) => dashboardToolOf(method, siteUrl)),
    })
  }
  if (message.method !== DASHBOARD_RPC_METHODS.TOOLS_CALL) {
    return fault(id, DASHBOARD_RPC_CODES.METHOD_NOT_FOUND, `There is no method ${message.method}.`)
  }
  const call: DashboardToolCall = isRecord(message.params) ? message.params : {}
  const tool = methods.find((method) => dashboardToolName(method) === call.name)
  if (!tool) {
    return fault(id, DASHBOARD_RPC_CODES.INVALID_PARAMS, `There is no tool ${String(call.name)}.`)
  }
  try {
    return done(id, await called(tool, context, call))
  } catch (cause) {
    log.error('tool_failed', { tool: call.name, cause })
    return fault(id, DASHBOARD_RPC_CODES.INTERNAL_ERROR, DASHBOARD_INTERNAL_MESSAGE)
  }
}

export const dashboardRpcAnswers = async (
  methods: readonly DashboardMethod[],
  context: DashboardContext,
  payload: unknown,
): Promise<DashboardRpcAnswer[]> => {
  const answers: DashboardRpcAnswer[] = []
  for (const message of Array.isArray(payload) ? payload : [payload]) {
    const answer = await dashboardRpcAnswer(methods, context, message)
    if (answer) answers.push(answer)
  }
  return answers
}
