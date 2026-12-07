import {
  DASHBOARD_API_VERSION,
  DASHBOARD_MCP_CHECK_KEY,
  DASHBOARD_MCP_CLIENT,
  DASHBOARD_MCP_EFFECT_KEY,
  DASHBOARD_MCP_METHOD_KEY,
  DASHBOARD_MCP_SILENT,
  DASHBOARD_MCP_STARTED,
  DASHBOARD_MCP_VERSIONS,
  DASHBOARD_RPC_VERSION,
} from '#api/constants/dashboard'
import { DASHBOARD_EFFECTS, DASHBOARD_RPC_METHODS } from '#api/constants/dashboard-sets'
import { PRODUCT_SLUG } from '#api/constants/product-config'
import { dashboardRpcAnswer } from '#api/lib/dashboard/mcp'
import type { DashboardContext, DashboardMethod } from '#api/types/interfaces/dashboard'
import type {
  DashboardMcpConnection,
  DashboardMcpOutcome,
  DashboardMcpTool,
} from '#api/types/interfaces/dashboard-surfaces'
import type { DashboardMcpTransport } from '#api/types/types/dashboard-ask'
import type { DashboardEffect } from '#api/types/types/dashboard-sets'
import { z } from 'zod'
import { valuesOf } from '#api/constants/sets'

const startShape = z.object({
  instructions: z.string().optional(),
  capabilities: z.object({ experimental: z.record(z.string(), z.unknown()).optional() }).optional(),
})

const hintsShape = z.object({
  readOnlyHint: z.boolean().optional(),
  destructiveHint: z.boolean().optional(),
  openWorldHint: z.boolean().optional(),
})

const toolShape = z.object({
  name: z.string(),
  title: z.string().optional(),
  description: z.string().optional(),
  inputSchema: z.record(z.string(), z.unknown()),
  annotations: hintsShape.optional(),
  _meta: z.record(z.string(), z.unknown()).optional(),
})

const listShape = z.object({ tools: z.array(toolShape) })

const faultShape = z.object({
  error: z.object({ type: z.string(), code: z.string(), message: z.string() }),
})

const resultShape = z.object({
  content: z.array(z.object({ type: z.string(), text: z.string().optional() })).default([]),
  structuredContent: z.unknown().optional(),
  isError: z.boolean().optional(),
})

const effectOf = (hints: z.output<typeof hintsShape> | undefined): DashboardEffect => {
  if (hints?.readOnlyHint === true) return DASHBOARD_EFFECTS.READ
  if (hints?.destructiveHint !== false) return DASHBOARD_EFFECTS.DESTROY
  return hints.openWorldHint === false ? DASHBOARD_EFFECTS.WRITE : DASHBOARD_EFFECTS.SEND
}

const effectIn = (meta: Record<string, unknown> | undefined): DashboardEffect | undefined => {
  const given = meta?.[DASHBOARD_MCP_EFFECT_KEY]
  return valuesOf(DASHBOARD_EFFECTS).find((effect) => effect === given)
}

const toolOf = (tool: z.output<typeof toolShape>): DashboardMcpTool => {
  const call = tool._meta?.[DASHBOARD_MCP_METHOD_KEY]
  return {
    name: tool.name,
    call: typeof call === 'string' ? call : tool.name,
    title: tool.title ?? tool.name,
    description: tool.description ?? '',
    inputSchema: tool.inputSchema,
    effect: effectIn(tool._meta) ?? effectOf(tool.annotations),
  }
}

const outcomeOf = (raw: unknown): DashboardMcpOutcome => {
  const result = resultShape.parse(raw)
  const text = result.content.map((part) => part.text ?? '').join('\n')
  if (!result.isError) return { ok: true, text, data: result.structuredContent, fault: null }
  const fault = faultShape.safeParse(result.structuredContent)
  return { ok: false, text, data: null, fault: fault.success ? fault.data.error : null }
}

export const dashboardMcpConnection = async (
  send: DashboardMcpTransport,
): Promise<DashboardMcpConnection> => {
  let sent = 0
  const request = async (method: string, params?: unknown): Promise<unknown> => {
    sent += 1
    const answer = await send({ jsonrpc: DASHBOARD_RPC_VERSION, id: sent, method, params })
    if (!answer || answer.error) throw new Error(answer?.error?.message ?? DASHBOARD_MCP_SILENT)
    return answer.result
  }
  const call = async (name: string, input: unknown, meta?: Record<string, unknown>) =>
    outcomeOf(
      await request(DASHBOARD_RPC_METHODS.TOOLS_CALL, {
        name,
        arguments: input,
        ...(meta ? { _meta: meta } : {}),
      }),
    )

  const [protocolVersion] = DASHBOARD_MCP_VERSIONS
  const hello = startShape.parse(
    await request(DASHBOARD_RPC_METHODS.INITIALIZE, {
      protocolVersion,
      capabilities: {},
      clientInfo: { name: `${PRODUCT_SLUG}-${DASHBOARD_MCP_CLIENT}`, version: DASHBOARD_API_VERSION },
    }),
  )
  await send({ jsonrpc: DASHBOARD_RPC_VERSION, method: DASHBOARD_MCP_STARTED })
  const listed = listShape.parse(await request(DASHBOARD_RPC_METHODS.TOOLS_LIST))
  const checks = Boolean(hello.capabilities?.experimental?.[DASHBOARD_MCP_CHECK_KEY])

  return {
    instructions: hello.instructions ?? '',
    tools: listed.tools.map(toolOf),
    check: checks
      ? (name, input) => call(name, input, { [DASHBOARD_MCP_CHECK_KEY]: true })
      : null,
    call: (name, input) => call(name, input),
  }
}

export const dashboardLocalTransport =
  (methods: readonly DashboardMethod[], context: DashboardContext): DashboardMcpTransport =>
  (message) =>
    dashboardRpcAnswer(methods, context, message)
