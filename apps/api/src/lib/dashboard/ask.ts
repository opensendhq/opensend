import {
  DASHBOARD_ASK_CALL_MAX,
  DASHBOARD_ASK_CONFIRM_TEXT,
  DASHBOARD_ASK_EMPTY_TEXT,
  DASHBOARD_ASK_LAST_MESSAGE,
  DASHBOARD_ASK_MESSAGES_MAX,
  DASHBOARD_ASK_NAME_MAX,
  DASHBOARD_ASK_ONE_CHANGE,
  DASHBOARD_ASK_PAGE_MAX,
  DASHBOARD_ASK_PER_WINDOW,
  DASHBOARD_ASK_REDACTED,
  DASHBOARD_ASK_RESULT_MAX,
  DASHBOARD_ASK_RETRIES,
  DASHBOARD_ASK_SCHEMA_KEY,
  DASHBOARD_ASK_SECRET_FIELDS,
  DASHBOARD_ASK_SPACES,
  DASHBOARD_ASK_STEPS_MAX,
  DASHBOARD_ASK_TEMPERATURE,
  DASHBOARD_ASK_TEXT_MAX,
  DASHBOARD_ASK_THROTTLE_KIND,
  DASHBOARD_ASK_TIMEOUT_MS,
  DASHBOARD_ASK_TOKENS_MAX,
  DASHBOARD_ASK_TRUNCATED_NOTE,
  DASHBOARD_ASK_WAITING,
  DASHBOARD_ASK_WAITING_NOTE,
  DASHBOARD_ASK_WINDOW_MS,
  dashboardAskDone,
  dashboardAskSystem,
} from '#api/constants/dashboard-ask'
import {
  DASHBOARD_ASK_ROLES,
  DASHBOARD_CALLS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { dashboardErrorFrom, invalidBecause, refused } from '#api/lib/dashboard/errors'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import type { DashboardAskStep, DashboardAskTurn } from '#api/types/interfaces/dashboard-ask'
import type {
  DashboardMcpConnection,
  DashboardMcpTool,
} from '#api/types/interfaces/dashboard-surfaces'
import type { DashboardAskConnect } from '#api/types/types/dashboard-ask'
import { DASHBOARD_DAY_KEY_LENGTH, DASHBOARD_INTERNAL_MESSAGE } from '#api/constants/dashboard'
import { countedWithin } from '#api/lib/dashboard/auth-throttle'
import { workspaceRowOf } from '#api/lib/dashboard/workspace'
import { PRODUCT_NAME } from '#api/constants/product-config'
import { API_PATHS } from '#api/constants/api-paths'
import { generateText, isStepCount, jsonSchema, tool } from 'ai'
import { isoOf } from '#api/lib/dashboard/page'
import { z } from 'zod'

const askMessage = z.object({
  role: z.nativeEnum({ ...DASHBOARD_ASK_ROLES }).describe('Who said it: `user` or `assistant`.'),
  text: z.string().trim().min(1).max(DASHBOARD_ASK_TEXT_MAX).describe('What was said.'),
})

const askRun = z.object({
  call: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_ASK_CALL_MAX)
    .describe('The name of the method to run, such as `domains.create`.'),
  input: z.record(z.string(), z.unknown()).describe('The input for that method.'),
})

export const askInput = z.object({
  messages: z
    .array(askMessage)
    .max(DASHBOARD_ASK_MESSAGES_MAX)
    .describe('The conversation so far, oldest first. The last message is the question.'),
  page: z
    .string()
    .trim()
    .max(DASHBOARD_ASK_PAGE_MAX)
    .optional()
    .describe('The screen the person is on, so the answer can be about it.'),
  run: askRun
    .optional()
    .describe(
      'A change the assistant proposed and the person confirmed. With it the change is made and no model is asked.',
    ),
})

const askStepView = z.object({
  call: z.string().describe('The method that was run.'),
  title: z.string().describe('The method in a few words.'),
  ok: z.boolean().describe('Whether it worked.'),
})

const askProposalView = z.object({
  call: z.string().describe('The method the assistant wants to run.'),
  title: z.string().describe('The method in a few words.'),
  description: z.string().describe('What running it would do.'),
  effect: z
    .nativeEnum({ ...DASHBOARD_EFFECTS })
    .describe('What it does to your data: `write`, `send` or `destroy`.'),
  input: z.record(z.string(), z.unknown()).describe('The input it would be run with.'),
})

export const askView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.ASK_ANSWER),
  text: z.string().describe('The answer, as plain text.'),
  steps: z.array(askStepView).describe('The methods that were run to find the answer.'),
  proposal: askProposalView
    .nullable()
    .describe('A change the assistant wants to make and is waiting for a yes on, or `null`.'),
  result: z.record(z.string(), z.unknown()).nullable().describe('What a confirmed change returned, or `null`.'),
})

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const oneLine = (value: string): string =>
  value.replace(DASHBOARD_ASK_SPACES, ' ').trim().slice(0, DASHBOARD_ASK_NAME_MAX)

export const withoutSecrets = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(withoutSecrets)
  if (!isRecord(value)) return value
  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [
      key,
      DASHBOARD_ASK_SECRET_FIELDS.includes(key) ? DASHBOARD_ASK_REDACTED : withoutSecrets(inner),
    ]),
  )
}

export const shownToModel = (answer: unknown): unknown => {
  const safe = withoutSecrets(answer)
  const text = JSON.stringify(safe) ?? ''
  return text.length > DASHBOARD_ASK_RESULT_MAX
    ? {
        truncated: true,
        note: DASHBOARD_ASK_TRUNCATED_NOTE,
        json: text.slice(0, DASHBOARD_ASK_RESULT_MAX),
      }
    : safe
}

const schemaForModel = (schema: Record<string, unknown>): Record<string, unknown> => ({
  type: 'object',
  ...Object.fromEntries(
    Object.entries(schema).filter(([key]) => key !== DASHBOARD_ASK_SCHEMA_KEY),
  ),
})

const stepOf = (tool: DashboardMcpTool, ok: boolean): DashboardAskStep => ({
  call: tool.call,
  title: tool.title,
  ok,
})

const looked = async (
  connection: DashboardMcpConnection,
  tool: DashboardMcpTool,
  args: unknown,
  turn: DashboardAskTurn,
): Promise<unknown> => {
  try {
    const outcome = await connection.call(tool.name, args ?? {})
    turn.steps.push(stepOf(tool, outcome.ok))
    return outcome.ok ? shownToModel(outcome.data) : { error: outcome.text }
  } catch (cause) {
    turn.fault ??= cause
    turn.steps.push(stepOf(tool, false))
    return { error: DASHBOARD_INTERNAL_MESSAGE }
  }
}

const proposed = async (
  connection: DashboardMcpConnection,
  tool: DashboardMcpTool,
  args: unknown,
  turn: DashboardAskTurn,
): Promise<unknown> => {
  if (turn.proposal) return { error: DASHBOARD_ASK_ONE_CHANGE }
  try {
    const checked = await connection.check?.(tool.name, args ?? {})
    if (checked && !checked.ok) return { error: checked.text }
  } catch (cause) {
    turn.fault ??= cause
    return { error: DASHBOARD_INTERNAL_MESSAGE }
  }
  if (turn.proposal) return { error: DASHBOARD_ASK_ONE_CHANGE }
  turn.proposal = {
    call: tool.call,
    title: tool.title,
    description: tool.description,
    effect: tool.effect,
    input: isRecord(args) ? args : {},
  }
  return { status: DASHBOARD_ASK_WAITING, note: DASHBOARD_ASK_WAITING_NOTE }
}

const toolsFor = (connection: DashboardMcpConnection, turn: DashboardAskTurn) =>
  Object.fromEntries(
    connection.tools.map((offered) => [
      offered.name,
      tool({
        description: `${offered.title}. ${offered.description}`,
        inputSchema: jsonSchema(schemaForModel(offered.inputSchema)),
        execute: async (args: unknown): Promise<unknown> =>
          offered.effect === DASHBOARD_EFFECTS.READ
            ? looked(connection, offered, args, turn)
            : proposed(connection, offered, args, turn),
      }),
    ]),
  )

const carriedOut = async (connection: DashboardMcpConnection, run: z.output<typeof askRun>) => {
  const change = connection.tools.find(
    (candidate) => candidate.call === run.call && candidate.effect !== DASHBOARD_EFFECTS.READ,
  )
  if (!change) throw refused(DASHBOARD_REFUSALS.ASK_CHANGE_UNKNOWN)
  const outcome = await connection.call(change.name, run.input)
  if (!outcome.ok) throw dashboardErrorFrom(outcome.fault)
  return {
    object: DASHBOARD_OBJECTS.ASK_ANSWER,
    text: dashboardAskDone(change.title),
    steps: [stepOf(change, true)],
    proposal: null,
    result: isRecord(outcome.data) ? outcome.data : { value: outcome.data },
  }
}

const admitted = async (context: DashboardContext): Promise<boolean> => {
  const asked = await countedWithin(
    context.store,
    context.ports,
    DASHBOARD_ASK_THROTTLE_KIND,
    context.actor.workspaceId,
    DASHBOARD_ASK_WINDOW_MS,
  )
  return asked <= DASHBOARD_ASK_PER_WINDOW
}

export const answerAsk = async (
  context: DashboardContext,
  input: z.output<typeof askInput>,
  connect: DashboardAskConnect,
) => {
  if (input.run) return carriedOut(await connect(context), input.run)
  const first = input.messages.findIndex((message) => message.role === DASHBOARD_ASK_ROLES.USER)
  const messages = first < 0 ? [] : input.messages.slice(first)
  if (messages.at(-1)?.role !== DASHBOARD_ASK_ROLES.USER) {
    throw invalidBecause(DASHBOARD_ASK_LAST_MESSAGE)
  }
  const model = context.ports.model
  if (!model) throw refused(DASHBOARD_REFUSALS.ASK_OFF)
  if (!(await admitted(context))) throw refused(DASHBOARD_REFUSALS.ASK_BUSY)

  const workspace = await workspaceRowOf(context)
  const connection = await connect(context)
  const turn: DashboardAskTurn = { steps: [], proposal: null, fault: null }
  let text = ''
  try {
    const answer = await generateText({
      model: await model(),
      system: dashboardAskSystem({
        product: PRODUCT_NAME,
        workspace: oneLine(workspace.name),
        person: oneLine(context.actor.name),
        day: isoOf(context.ports.now()).slice(0, DASHBOARD_DAY_KEY_LENGTH),
        page: oneLine(input.page ?? ''),
        tools: connection.instructions,
      }),
      messages: messages.map((message) => ({ role: message.role, content: message.text })),
      tools: toolsFor(connection, turn),
      stopWhen: isStepCount(DASHBOARD_ASK_STEPS_MAX),
      maxOutputTokens: DASHBOARD_ASK_TOKENS_MAX,
      temperature: DASHBOARD_ASK_TEMPERATURE,
      maxRetries: DASHBOARD_ASK_RETRIES,
      abortSignal: AbortSignal.timeout(DASHBOARD_ASK_TIMEOUT_MS),
    })
    text = answer.text.trim()
  } catch {
    if (turn.fault) throw turn.fault
    throw refused(DASHBOARD_REFUSALS.ASK_UNREACHABLE)
  }
  if (turn.fault) throw turn.fault

  return {
    object: DASHBOARD_OBJECTS.ASK_ANSWER,
    text: text || (turn.proposal ? DASHBOARD_ASK_CONFIRM_TEXT : DASHBOARD_ASK_EMPTY_TEXT),
    steps: turn.steps,
    proposal: turn.proposal,
    result: null,
  }
}

export const askMethod = (connect: DashboardAskConnect) =>
  defineDashboardMethod({
    namespace: DASHBOARD_NAMESPACES.ASK,
    call: DASHBOARD_CALLS.SEND,
    title: 'Ask the assistant',
    description:
      'Answers a question about the workspace by looking it up with the methods of this API. A change is never carried out by asking: the answer holds the change it proposes, and sending that back as run carries it out.',
    ask: 'Why did my last email bounce?',
    effect: DASHBOARD_EFFECTS.SEND,
    scope: DASHBOARD_SCOPES.WORKSPACE_READ,
    http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_ASK },
    input: askInput,
    output: askView,
    sample: {
      messages: [{ role: DASHBOARD_ASK_ROLES.USER, text: 'Which domains are not verified yet?' }],
    },
    run: (context, input) => answerAsk(context, input, connect),
  })
