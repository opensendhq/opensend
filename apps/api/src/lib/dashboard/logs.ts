import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_LOG_OUTCOMES,
  DASHBOARD_MODES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_RPC_METHODS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_CLIENT_ERROR_MIN,
  DASHBOARD_CONTENT_TYPE_HEADER,
  DASHBOARD_JSON_TYPE,
  DASHBOARD_LOG_MESSAGE_MAX,
  DASHBOARD_LOG_NO_DETAILS,
  DASHBOARD_LOG_TOOL_MAX,
  DASHBOARD_MCP_BATCH_MAX,
  DASHBOARD_SERVER_ERROR_MIN,
} from '#api/constants/dashboard'
import { byId, dashboardTime, listOf, pageInput, windowInput } from '#api/lib/dashboard/schemas'
import type {
  DashboardContext,
  DashboardLogDetails,
  DashboardLogError,
  DashboardLogRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardHttpMethod, DashboardLogOutcome } from '#api/types/types/dashboard-sets'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { isoOf, pageOf } from '#api/lib/dashboard/page'
import { notFound } from '#api/lib/dashboard/errors'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

export const logView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.LOG),
  id: z.string().describe('The id of the log entry.'),
  method: z.nativeEnum({ ...DASHBOARD_HTTP_METHODS }).describe('The HTTP verb of the request.'),
  path: z.string().describe('The path that was asked for.'),
  status: z.number().int().describe('The HTTP status of the answer.'),
  outcome: z
    .nativeEnum({ ...DASHBOARD_LOG_OUTCOMES })
    .describe('`success` for a 2xx answer, `client_error` for 4xx, `server_error` for 5xx.'),
  durationMs: z.number().nonnegative().describe('How long the request took, in milliseconds.'),
  keyId: z.string().nullable().describe('The id of the API key that made it, or `null`.'),
  mode: z
    .nativeEnum({ ...DASHBOARD_MODES })
    .describe('`test` when a test key made the request, otherwise `live`.'),
  userAgent: z.string().describe('What the client called itself.'),
  requestId: z
    .string()
    .describe('The id the answer carried in its request id header. Empty on an older entry.'),
  error: z
    .object({
      type: z.string().describe('The kind of error, as in the answer.'),
      code: z.string().describe('The code of the error, as in the answer.'),
      message: z.string().describe('What the answer said was wrong.'),
    })
    .nullable()
    .describe('Why the request failed, or `null` when it did not.'),
  resource: z
    .object({
      object: z.string().describe('The kind of thing, such as `email` or `domain`.'),
      id: z.string().describe('Its id.'),
    })
    .nullable()
    .describe('What a request that changed something made or changed, or `null`.'),
  tool: z
    .string()
    .nullable()
    .describe('The tool an MCP request called, such as `emails_send`, or `null`.'),
  createdAt: dashboardTime.describe('When the request was made.'),
})

export const logListInput = pageInput.merge(windowInput).extend({
  method: z
    .nativeEnum({ ...DASHBOARD_HTTP_METHODS })
    .optional()
    .describe('Only requests with this HTTP verb.'),
  outcome: z
    .nativeEnum({ ...DASHBOARD_LOG_OUTCOMES })
    .optional()
    .describe('Only requests that ended this way: `success`, `client_error` or `server_error`.'),
  keyId: z.string().optional().describe('Only requests made with this API key.'),
  resourceId: z
    .string()
    .optional()
    .describe('Only requests that made or changed the thing with this id, such as an email.'),
  tool: z.string().optional().describe('Only MCP requests that called this tool.'),
})

export const logOutcomeOf = (status: number): DashboardLogOutcome =>
  status >= DASHBOARD_SERVER_ERROR_MIN
    ? DASHBOARD_LOG_OUTCOMES.SERVER_ERROR
    : status >= DASHBOARD_CLIENT_ERROR_MIN
      ? DASHBOARD_LOG_OUTCOMES.CLIENT_ERROR
      : DASHBOARD_LOG_OUTCOMES.SUCCESS

export const logViewOf = (row: DashboardLogRow): z.input<typeof logView> => ({
  object: DASHBOARD_OBJECTS.LOG,
  id: row.id,
  method: row.method,
  path: row.path,
  status: row.status,
  outcome: row.outcome,
  durationMs: row.durationMs,
  keyId: row.keyId,
  mode: row.mode,
  userAgent: row.userAgent,
  requestId: row.requestId,
  error: row.error,
  resource:
    row.resourceObject && row.resourceId
      ? { object: row.resourceObject, id: row.resourceId }
      : null,
  tool: row.tool ?? null,
  createdAt: isoOf(row.createdAt),
})

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const textIn = (record: Record<string, unknown>, field: string): string | null => {
  const value = record[field]
  return typeof value === 'string' && value ? value : null
}

const logErrorOf = (body: Record<string, unknown>): DashboardLogError | null => {
  const fault = isRecord(body.error) ? body.error : body
  const code = textIn(fault, 'code') ?? textIn(fault, 'name')
  const message = textIn(fault, 'message')
  if (!code || !message) return null
  return {
    type: textIn(fault, 'type') ?? code,
    code,
    message: message.slice(0, DASHBOARD_LOG_MESSAGE_MAX),
  }
}

const logResourceOf = (
  body: Record<string, unknown>,
): Pick<DashboardLogDetails, 'resourceObject' | 'resourceId'> => {
  const resourceObject = textIn(body, 'object')
  const resourceId = textIn(body, 'id')
  return resourceObject && resourceId
    ? { resourceObject, resourceId }
    : { resourceObject: null, resourceId: null }
}

export const logDetailsOf = async (
  response: Response,
  method: DashboardHttpMethod,
): Promise<DashboardLogDetails> => {
  const failed = response.status >= DASHBOARD_CLIENT_ERROR_MIN
  if (!failed && method === DASHBOARD_HTTP_METHODS.GET) return DASHBOARD_LOG_NO_DETAILS
  const type = response.headers.get(DASHBOARD_CONTENT_TYPE_HEADER) ?? ''
  if (!type.includes(DASHBOARD_JSON_TYPE)) return DASHBOARD_LOG_NO_DETAILS
  try {
    const body: unknown = await response.clone().json()
    if (!isRecord(body)) return DASHBOARD_LOG_NO_DETAILS
    if (failed) return { ...DASHBOARD_LOG_NO_DETAILS, error: logErrorOf(body) }
    return { ...DASHBOARD_LOG_NO_DETAILS, ...logResourceOf(body) }
  } catch {
    return DASHBOARD_LOG_NO_DETAILS
  }
}

const toolCallsIn = (payload: unknown): Record<string, unknown>[] => {
  const messages: unknown[] = Array.isArray(payload) ? payload : [payload]
  if (messages.length > DASHBOARD_MCP_BATCH_MAX) return []
  return messages.filter(
    (message): message is Record<string, unknown> =>
      isRecord(message) && message.method === DASHBOARD_RPC_METHODS.TOOLS_CALL,
  )
}

const answerTo = (body: unknown, id: unknown): Record<string, unknown> | null => {
  for (const answer of Array.isArray(body) ? body : [body]) {
    if (isRecord(answer) && answer.id === id) return answer
  }
  return null
}

const toolCallDetails = (
  call: Record<string, unknown>,
  body: unknown,
  changes: (tool: string) => boolean,
): DashboardLogDetails => {
  const tool = isRecord(call.params) ? textIn(call.params, 'name') : null
  if (!tool) return DASHBOARD_LOG_NO_DETAILS
  const named: DashboardLogDetails = {
    ...DASHBOARD_LOG_NO_DETAILS,
    tool: tool.slice(0, DASHBOARD_LOG_TOOL_MAX),
  }
  const answer = answerTo(body, call.id)
  const result = answer && isRecord(answer.result) ? answer.result : null
  const content = result && isRecord(result.structuredContent) ? result.structuredContent : null
  if (!result || !content) return named
  if (result.isError === true) return { ...named, error: logErrorOf(content) }
  return changes(tool) ? { ...named, ...logResourceOf(content) } : named
}

export const logToolDetailsOf = async (
  payload: unknown,
  response: Response,
  changes: (tool: string) => boolean,
): Promise<DashboardLogDetails[]> => {
  const calls = toolCallsIn(payload)
  if (calls.length === 0) return [DASHBOARD_LOG_NO_DETAILS]
  const body: unknown = await response
    .clone()
    .json()
    .catch(() => null)
  return calls.map((call) => toolCallDetails(call, body, changes))
}

export const listLogs = (context: DashboardContext, input: z.output<typeof logListInput>) =>
  pageOf(
    context,
    DASHBOARD_COLLECTIONS.LOGS,
    input,
    {
      method: input.method,
      outcome: input.outcome,
      keyId: input.keyId,
      resourceId: input.resourceId,
      tool: input.tool,
    },
    logViewOf,
  )

export const getLog = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await context.store.get(
    DASHBOARD_COLLECTIONS.LOGS,
    context.actor.workspaceId,
    input.id,
  )
  if (!row) throw notFound(DASHBOARD_OBJECTS.LOG, input.id)
  return logViewOf(row)
}

export const logsList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.LOGS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List logs',
  description: 'Every request an API key has made, newest first, by method, outcome and time.',
  ask: 'Show the failed requests from today.',
  effect: DASHBOARD_EFFECTS.READ,
  asTool: {
    description: 'Every request an API key has made, newest first, by outcome, key and time.',
    hidden: ['method'],
  },
  scope: DASHBOARD_SCOPES.LOGS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_LOGS },
  input: logListInput,
  output: listOf(logView),
  sample: { outcome: DASHBOARD_LOG_OUTCOMES.CLIENT_ERROR },
  run: listLogs,
})

export const logsGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.LOGS,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve log',
  description: 'One request: what was asked, what was answered and how long it took.',
  ask: 'What went wrong in log_07?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.LOGS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_LOG },
  input: byId,
  output: logView,
  sample: { id: 'log_07' },
  run: getLog,
})
