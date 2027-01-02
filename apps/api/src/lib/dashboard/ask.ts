import {
  DASHBOARD_ASK_CALL_MAX,
  DASHBOARD_ASK_LOG_FAILED,
  DASHBOARD_ASK_LOG_SCOPE,
  DASHBOARD_ASK_OPEN_DESCRIPTION,
  DASHBOARD_ASK_OPEN_MAX,
  DASHBOARD_ASK_OPEN_SCHEMA,
  DASHBOARD_ASK_OPEN_TOOL,
  DASHBOARD_ASK_PAGE_PATH,
  DASHBOARD_ASK_PAGE_TOOLS_MAX,
  dashboardAskCatalogLine,
  DASHBOARD_ASK_CONFIRM_TEXT,
  DASHBOARD_ASK_EMPTY_TEXT,
  DASHBOARD_ASK_LAST_MESSAGE,
  DASHBOARD_ASK_MESSAGES_MAX,
  DASHBOARD_ASK_NAME_MAX,
  DASHBOARD_ASK_ONE_CHANGE,
  DASHBOARD_ASK_PAGE_MAX,
  DASHBOARD_ASK_PER_WINDOW,
  DASHBOARD_ASK_RESULT_MAX,
  DASHBOARD_ASK_RETRIES,
  DASHBOARD_ASK_SCHEMA_KEY,
  DASHBOARD_ASK_SPACES,
  DASHBOARD_ASK_STEPS_MAX,
  DASHBOARD_ASK_TEMPERATURE,
  DASHBOARD_ASK_TEXT_MAX,
  DASHBOARD_ASK_THROTTLE_KIND,
  DASHBOARD_ASK_TIMEOUT_MS,
  DASHBOARD_ASK_TOKENS_MAX,
  DASHBOARD_ASK_FILE_TOKENS_MAX,
  DASHBOARD_ASK_TRUNCATED_NOTE,
  DASHBOARD_ASK_WAITING,
  DASHBOARD_ASK_WAITING_NOTE,
  DASHBOARD_ASK_WINDOW_MS,
  DASHBOARD_CHAT_INPUT_MAX,
  dashboardAskDone,
  dashboardAskSystem,
} from '#api/constants/dashboard-ask'
import {
  DASHBOARD_ASK_BATCH_FULL,
  DASHBOARD_ASK_BATCH_MAX,
  DASHBOARD_ASK_FILES_LAST,
  DASHBOARD_ASK_FILES_MAX,
  DASHBOARD_ASK_FILES_MEGABYTES,
  DASHBOARD_ASK_DOCUMENT_FILE_MEGABYTES,
  DASHBOARD_ASK_IMAGE_FILE_MEGABYTES,
  DASHBOARD_ASK_RUN_ONE,
  DASHBOARD_ASK_TEXT_FILE_MEGABYTES,
  dashboardAskBatchDone,
  dashboardAskBatchWaiting,
} from '#api/constants/dashboard-ask-files'
import {
  DASHBOARD_ASK_ROLES,
  DASHBOARD_CALLS,
  DASHBOARD_EFFECTS,
  DASHBOARD_ERROR_CODES,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { dashboardErrorFrom, invalidBecause, refused } from '#api/lib/dashboard/errors'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import type {
  DashboardAskAsked,
  DashboardAskAttempt,
  DashboardAskBatchInput,
  DashboardAskProposal,
  DashboardAskStep,
  DashboardAskTurn,
} from '#api/types/interfaces/dashboard-ask'
import type {
  DashboardMcpConnection,
  DashboardMcpOutcome,
  DashboardMcpTool,
} from '#api/types/interfaces/dashboard-surfaces'
import type {
  DashboardAskConnect,
  DashboardAskDocsRead,
  DashboardAskModel,
  DashboardAskPart,
} from '#api/types/types/dashboard-ask'
import { DASHBOARD_DAY_KEY_LENGTH, DASHBOARD_INTERNAL_MESSAGE } from '#api/constants/dashboard'
import { documentText } from '#api/lib/dashboard/ask-documents'
import { askFileInput, askFilePartsOf, checkedAskFiles } from '#api/lib/dashboard/ask-files'
import { withoutSecrets } from '#api/lib/dashboard/ask-secrets'
import { countedWithin } from '#api/lib/dashboard/auth-throttle'
import { dashboardHostOf } from '#api/lib/dashboard/host'
import { workspaceRowOf } from '#api/lib/dashboard/workspace'
import { PRODUCT_NAME } from '#api/constants/product-config'
import { API_PATHS } from '#api/constants/api-paths'
import type { ModelMessage } from 'ai'
import { isoOf } from '#api/lib/dashboard/page'
import { DASHBOARD_AI_MODELS } from '#api/constants/dashboard-automations'
import { createLog } from '#api/lib/log'
import { docsListed, docsRead } from '#api/lib/dashboard/ask-docs'
import { planNameOf } from '#api/lib/dashboard/plan-usage'
import {
  DASHBOARD_ASK_DOCS_LIST_DESCRIPTION,
  DASHBOARD_ASK_DOCS_LIST_SCHEMA,
  DASHBOARD_ASK_DOCS_LIST_TOOL,
  DASHBOARD_ASK_DOCS_READ_DESCRIPTION,
  DASHBOARD_ASK_DOCS_READ_SCHEMA,
  DASHBOARD_ASK_DOCS_READ_TOOL,
  DASHBOARD_ASK_DOCS_TOOLS,
} from '#api/constants/dashboard-ask-docs'
import { z } from 'zod'

const log = createLog(DASHBOARD_ASK_LOG_SCOPE)

const askMessage = z.object({
  role: z.nativeEnum({ ...DASHBOARD_ASK_ROLES }).describe('Who said it: `user` or `assistant`.'),
  text: z.string().trim().min(1).max(DASHBOARD_ASK_TEXT_MAX).describe('What was said.'),
  files: z
    .array(askFileInput)
    .max(DASHBOARD_ASK_FILES_MAX)
    .optional()
    .describe(
      `Files that go with the question, on the last message only: text files in UTF-8 (plain text, CSV, JSON, Markdown, HTML, \`.eml\`) of up to ${DASHBOARD_ASK_TEXT_FILE_MEGABYTES} MB, PNG, JPEG, WebP or GIF images of up to ${DASHBOARD_ASK_IMAGE_FILE_MEGABYTES} MB, and PDFs with text and Excel spreadsheets (\`.xlsx\`) of up to ${DASHBOARD_ASK_DOCUMENT_FILE_MEGABYTES} MB, read as their text, ${DASHBOARD_ASK_FILES_MEGABYTES} MB together. They are read for this question and not kept.`,
    ),
})

const askInputRecord = z.record(z.string(), z.unknown())

const askRun = z
  .object({
    call: z
      .string()
      .trim()
      .min(1)
      .max(DASHBOARD_ASK_CALL_MAX)
      .describe('The name of the method to run, such as `domains.create`.'),
    input: askInputRecord
      .optional()
      .describe('The input for that method. Leave it out when you send `batch`.'),
    batch: z
      .array(askInputRecord)
      .min(1)
      .max(DASHBOARD_ASK_BATCH_MAX)
      .optional()
      .describe(
        'The inputs of a batch the assistant proposed, in its order, in place of `input`. The method is run once for each, and the answer says which were refused.',
      ),
  })
  .refine((run) => (run.input === undefined) !== (run.batch === undefined), DASHBOARD_ASK_RUN_ONE)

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
  shown: z
    .record(z.string(), z.unknown())
    .optional()
    .describe(
      'What the input alone does not say, for a change that sends or deletes by an id: who an email goes to, its subject and its text, or what would be deleted. Show it to the person beside `input` before they confirm.',
    ),
  batch: z
    .array(z.record(z.string(), z.unknown()))
    .optional()
    .describe(
      `Only in the answer to a question that carried files, when the assistant wants the same change for several rows of a file: every input, in order, up to ${DASHBOARD_ASK_BATCH_MAX}. \`input\` is then the first. Confirm it by sending them back as \`run.batch\`.`,
    ),
})

export const askView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.ASK_ANSWER),
  text: z.string().describe('The answer, as plain text.'),
  steps: z.array(askStepView).describe('The methods that were run to find the answer.'),
  proposal: askProposalView
    .nullable()
    .describe('A change the assistant wants to make and is waiting for a yes on, or `null`.'),
  result: z
    .record(z.string(), z.unknown())
    .nullable()
    .describe(
      'What a confirmed change returned, or `null`. For a batch, a list with what each input returned or why it was refused, and how many were done.',
    ),
})

const openInput = z.object({ names: z.array(z.string()) })

const previewShape = z.object({
  pinned: z.record(z.string(), z.unknown()),
  shown: z.record(z.string(), z.unknown()),
})

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const oneLine = (value: string): string =>
  value.replace(DASHBOARD_ASK_SPACES, ' ').trim().slice(0, DASHBOARD_ASK_NAME_MAX)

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

const joins = (turn: DashboardAskTurn, tool: DashboardMcpTool): boolean =>
  turn.batching && turn.proposal?.call === tool.call && !turn.proposal.shown

const previewOf = (
  checked: DashboardMcpOutcome | undefined,
): z.output<typeof previewShape> | null => previewShape.safeParse(checked?.data).data ?? null

const fitsOneProposal = (inputs: DashboardAskBatchInput[]): boolean =>
  inputs.length <= DASHBOARD_ASK_BATCH_MAX &&
  JSON.stringify(inputs.map((entry) => entry.input)).length <= DASHBOARD_CHAT_INPUT_MAX

const waiting = (turn: DashboardAskTurn) => ({
  status: DASHBOARD_ASK_WAITING,
  note: turn.batching ? dashboardAskBatchWaiting(turn.inputs.length) : DASHBOARD_ASK_WAITING_NOTE,
})

const knownIn = (tool: DashboardMcpTool, args: unknown): Record<string, unknown> => {
  if (!isRecord(args)) return {}
  const { properties } = tool.inputSchema
  if (!isRecord(properties)) return args
  return Object.fromEntries(Object.entries(args).filter(([key]) => Object.hasOwn(properties, key)))
}

const proposed = async (
  connection: DashboardMcpConnection,
  tool: DashboardMcpTool,
  args: unknown,
  turn: DashboardAskTurn,
): Promise<unknown> => {
  const order = turn.asked
  turn.asked += 1
  if (turn.proposal && !joins(turn, tool)) return { error: DASHBOARD_ASK_ONE_CHANGE }
  let checked: DashboardMcpOutcome | undefined
  try {
    checked = await connection.check?.(tool.name, args ?? {})
    if (checked && !checked.ok) return { error: checked.text }
  } catch (cause) {
    turn.fault ??= cause
    return { error: DASHBOARD_INTERNAL_MESSAGE }
  }
  if (turn.proposal && !joins(turn, tool)) return { error: DASHBOARD_ASK_ONE_CHANGE }
  const preview = previewOf(checked)
  const input = { ...knownIn(tool, args), ...preview?.pinned }
  const inputs = [...turn.inputs, { order, input }]
  if (turn.proposal && !fitsOneProposal(inputs)) return { error: DASHBOARD_ASK_BATCH_FULL }
  turn.inputs = inputs
  turn.proposal ??= {
    call: tool.call,
    title: tool.title,
    description: tool.description,
    effect: tool.effect,
    input,
    ...(preview ? { shown: preview.shown } : {}),
  }
  return waiting(turn)
}

const proposalOf = (turn: DashboardAskTurn): DashboardAskProposal | null => {
  if (!turn.proposal) return null
  const inputs = turn.inputs
    .toSorted((left, right) => left.order - right.order)
    .map((entry) => entry.input)
  const [input = turn.proposal.input] = inputs
  return inputs.length > 1
    ? { ...turn.proposal, input, batch: inputs }
    : { ...turn.proposal, input }
}

const opened = (connection: DashboardMcpConnection, args: unknown, turn: DashboardAskTurn) => {
  const asked = [...new Set(openInput.safeParse(args).data?.names)].slice(0, DASHBOARD_ASK_OPEN_MAX)
  const known = asked.filter((name) => connection.tools.some((offered) => offered.name === name))
  for (const name of known) turn.open.add(name)
  return { opened: known, unknown: asked.filter((name) => !known.includes(name)) }
}

const toolsFor = async (
  connection: DashboardMcpConnection,
  turn: DashboardAskTurn,
  docs: DashboardAskDocsRead | null,
) => {
  const { jsonSchema, tool } = await import('#api/lib/dashboard/ask-sdk')
  return Object.fromEntries([
    [
      DASHBOARD_ASK_OPEN_TOOL,
      tool({
        description: DASHBOARD_ASK_OPEN_DESCRIPTION,
        inputSchema: jsonSchema(DASHBOARD_ASK_OPEN_SCHEMA),
        execute: async (args: unknown): Promise<unknown> => opened(connection, args, turn),
      }),
    ],
    ...(docs
      ? [
          [
            DASHBOARD_ASK_DOCS_LIST_TOOL,
            tool({
              description: DASHBOARD_ASK_DOCS_LIST_DESCRIPTION,
              inputSchema: jsonSchema(DASHBOARD_ASK_DOCS_LIST_SCHEMA),
              execute: async (): Promise<unknown> => docsListed(docs),
            }),
          ],
          [
            DASHBOARD_ASK_DOCS_READ_TOOL,
            tool({
              description: DASHBOARD_ASK_DOCS_READ_DESCRIPTION,
              inputSchema: jsonSchema(DASHBOARD_ASK_DOCS_READ_SCHEMA),
              execute: async (args: unknown): Promise<unknown> => docsRead(docs, args),
            }),
          ],
        ]
      : []),
    ...connection.tools.map((offered) => [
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
  ])
}

const openFor = (asked: DashboardAskAsked, turn: DashboardAskTurn, called: string[]): string[] => {
  for (const name of called) {
    if (asked.connection.tools.some((offered) => offered.name === name)) turn.open.add(name)
  }
  return [DASHBOARD_ASK_OPEN_TOOL, ...(asked.docs ? DASHBOARD_ASK_DOCS_TOOLS : []), ...turn.open]
}

const pageToolsOf = (connection: DashboardMcpConnection, page: string): string[] => {
  const [, path] = DASHBOARD_ASK_PAGE_PATH.exec(page) ?? []
  if (!path) return []
  const start = `${path.slice(1).split('-').join('_')}_`
  return connection.tools
    .filter((offered) => offered.effect === DASHBOARD_EFFECTS.READ && offered.name.startsWith(start))
    .slice(0, DASHBOARD_ASK_PAGE_TOOLS_MAX)
    .map((offered) => offered.name)
}

const resultOf = (data: unknown): Record<string, unknown> =>
  isRecord(data) ? data : { value: data }

const ranEach = async (
  connection: DashboardMcpConnection,
  change: DashboardMcpTool,
  inputs: Record<string, unknown>[],
): Promise<DashboardMcpOutcome[]> => {
  const outcomes: DashboardMcpOutcome[] = []
  for (const input of inputs) {
    outcomes.push(
      await connection
        .call(change.name, input)
        .catch(() => ({ ok: false, text: DASHBOARD_INTERNAL_MESSAGE, data: null, fault: null })),
    )
  }
  return outcomes
}

const batchCarriedOut = async (
  connection: DashboardMcpConnection,
  change: DashboardMcpTool,
  inputs: Record<string, unknown>[],
) => {
  const outcomes = await ranEach(connection, change, inputs)
  const done = outcomes.filter((outcome) => outcome.ok).length
  const [first] = outcomes
  if (done === 0) throw dashboardErrorFrom(first?.fault ?? null)
  return {
    object: DASHBOARD_OBJECTS.ASK_ANSWER,
    text: dashboardAskBatchDone(change.title, done, outcomes.length),
    steps: outcomes.map((outcome) => stepOf(change, outcome.ok)),
    proposal: null,
    result: {
      object: DASHBOARD_OBJECTS.LIST,
      data: outcomes.map((outcome, index) => ({
        index,
        result: outcome.ok ? resultOf(outcome.data) : null,
        error: outcome.ok
          ? null
          : {
              code: outcome.fault?.code ?? DASHBOARD_ERROR_CODES.INTERNAL_ERROR,
              message: outcome.fault?.message ?? outcome.text,
            },
      })),
      done,
      failed: outcomes.length - done,
    },
  }
}

const carriedOut = async (connection: DashboardMcpConnection, run: z.output<typeof askRun>) => {
  const change = connection.tools.find(
    (candidate) => candidate.call === run.call && candidate.effect !== DASHBOARD_EFFECTS.READ,
  )
  if (!change) throw refused(DASHBOARD_REFUSALS.ASK_CHANGE_UNKNOWN)
  if (run.batch) return batchCarriedOut(connection, change, run.batch)
  const outcome = await connection.call(change.name, run.input ?? {})
  if (!outcome.ok) throw dashboardErrorFrom(outcome.fault)
  return {
    object: DASHBOARD_OBJECTS.ASK_ANSWER,
    text: dashboardAskDone(change.title),
    steps: [stepOf(change, true)],
    proposal: null,
    result: resultOf(outcome.data),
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

const modelMessagesOf = (
  messages: z.output<typeof askMessage>[],
  parts: DashboardAskPart[],
): ModelMessage[] =>
  messages.map((message, index) =>
    index === messages.length - 1 && parts.length > 0
      ? {
          role: DASHBOARD_ASK_ROLES.USER,
          content: [...parts, { type: 'text', text: message.text }],
        }
      : { role: message.role, content: message.text },
  )

const modelOf = async (
  model: NonNullable<DashboardContext['ports']['model']>,
): Promise<DashboardAskModel> => {
  try {
    return await model()
  } catch {
    throw refused(DASHBOARD_REFUSALS.ASK_UNREACHABLE)
  }
}

const nameOf = (model: DashboardAskModel): string =>
  typeof model === 'string' ? model : model.modelId

const spareOf = async (
  model: NonNullable<DashboardContext['ports']['model']>,
  chosen: DashboardAskModel,
  asked: DashboardAskAsked,
): Promise<DashboardAskModel | null> => {
  if (asked.batching || asked.signal.aborted) return null
  const spare = await model(DASHBOARD_AI_MODELS.FAST).catch(() => null)
  return spare && nameOf(spare) !== nameOf(chosen) ? spare : null
}

const attempted = async (
  asked: DashboardAskAsked,
  model: DashboardAskModel | null,
): Promise<DashboardAskAttempt> => {
  const turn: DashboardAskTurn = {
    steps: [],
    proposal: null,
    fault: null,
    batching: asked.batching,
    asked: 0,
    inputs: [],
    open: new Set(asked.ahead),
  }
  if (!model) return { turn, text: null }
  const { generateText, isStepCount } = await import('#api/lib/dashboard/ask-sdk')
  const tools = await toolsFor(asked.connection, turn, asked.docs)
  try {
    const answer = await generateText({
      model,
      system: asked.system,
      messages: asked.messages,
      tools,
      prepareStep: ({ steps }) => ({
        activeTools: openFor(
          asked,
          turn,
          (steps.at(-1)?.toolCalls ?? []).map((call) => call.toolName),
        ),
      }),
      stopWhen: isStepCount(DASHBOARD_ASK_STEPS_MAX),
      maxOutputTokens: asked.batching ? DASHBOARD_ASK_FILE_TOKENS_MAX : DASHBOARD_ASK_TOKENS_MAX,
      temperature: DASHBOARD_ASK_TEMPERATURE,
      maxRetries: DASHBOARD_ASK_RETRIES,
      abortSignal: asked.signal,
    })
    if (turn.fault) throw turn.fault
    return { turn, text: answer.text.trim() }
  } catch (cause) {
    if (turn.fault) throw turn.fault
    log.error(DASHBOARD_ASK_LOG_FAILED, { model: nameOf(model), cause })
    return { turn, text: null }
  }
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
  if (input.messages.slice(0, -1).some((message) => (message.files ?? []).length > 0)) {
    throw invalidBecause(DASHBOARD_ASK_FILES_LAST)
  }
  const model = context.ports.model
  if (!model) throw refused(DASHBOARD_REFUSALS.ASK_OFF)
  const chosen = await modelOf(model)
  const files = checkedAskFiles(messages.at(-1)?.files ?? [], chosen)
  if (!(await admitted(context))) throw refused(DASHBOARD_REFUSALS.ASK_BUSY)
  const parts = await askFilePartsOf(files, dashboardHostOf(context.store).reads ?? documentText)

  const workspace = await workspaceRowOf(context)
  const connection = await connect(context)
  const page = oneLine(input.page ?? '')
  const asked: DashboardAskAsked = {
    connection,
    docs: context.ports.docs,
    ahead: pageToolsOf(connection, page),
    system: dashboardAskSystem({
      product: PRODUCT_NAME,
      workspace: oneLine(workspace.name),
      person: oneLine(context.actor.name),
      day: isoOf(context.ports.now()).slice(0, DASHBOARD_DAY_KEY_LENGTH),
      page,
      role: context.actor.role ?? '',
      plan: planNameOf(workspace),
      selfHosted: context.ports.selfHosted,
      docs: context.ports.docs !== null,
      tools: connection.instructions,
      catalog: connection.tools.map((offered) =>
        dashboardAskCatalogLine(offered.name, offered.title),
      ),
      files: files.length > 0,
      untracked: context.ports.untracked,
    }),
    messages: modelMessagesOf(messages, parts),
    batching: files.length > 0,
    signal: AbortSignal.timeout(DASHBOARD_ASK_TIMEOUT_MS),
  }
  const tried = await attempted(asked, chosen)
  const { turn, text } =
    tried.text === null ? await attempted(asked, await spareOf(model, chosen, asked)) : tried
  if (text === null) throw refused(DASHBOARD_REFUSALS.ASK_UNREACHABLE)

  const proposal = proposalOf(turn)
  return {
    object: DASHBOARD_OBJECTS.ASK_ANSWER,
    text: text || (proposal ? DASHBOARD_ASK_CONFIRM_TEXT : DASHBOARD_ASK_EMPTY_TEXT),
    steps: turn.steps,
    proposal,
    result: null,
  }
}

export const askMethod = (connect: DashboardAskConnect) =>
  defineDashboardMethod({
    namespace: DASHBOARD_NAMESPACES.ASK,
    call: DASHBOARD_CALLS.SEND,
    title: 'Ask the assistant',
    description:
      'Answers a question about the workspace by looking it up with the methods of this API. The question can carry files, such as a list of contacts, an email or a screenshot. A change is never carried out by asking: the answer holds the change it proposes, and sending that back as run carries it out.',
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
