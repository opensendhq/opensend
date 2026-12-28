import {
  DASHBOARD_ASK_CALL_MAX,
  DASHBOARD_ASK_TEXT_MAX,
  DASHBOARD_CHAT_ENTRIES_MAX,
  DASHBOARD_CHAT_FAULT_MAX,
  DASHBOARD_CHAT_INPUT_LARGE,
  DASHBOARD_CHAT_INPUT_MAX,
  DASHBOARD_CHAT_SHOWN_MAX,
  DASHBOARD_CHAT_STEPS_MAX,
  DASHBOARD_CHAT_TITLE_MAX,
  DASHBOARD_CHAT_UNTITLED,
  DASHBOARD_CHATS_KEPT,
} from '#api/constants/dashboard-ask'
import {
  DASHBOARD_ASK_BATCH_MAX,
  DASHBOARD_ASK_FILE_NAME_MAX,
  DASHBOARD_ASK_FILES_MAX,
} from '#api/constants/dashboard-ask-files'
import {
  DASHBOARD_ASK_ROLES,
  DASHBOARD_CALLS,
  DASHBOARD_CHANGE_STATES,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { byId, dashboardId, dashboardTime, removedView } from '#api/lib/dashboard/schemas'
import { DASHBOARD_ID_MAX, DASHBOARD_TEXT_MAX } from '#api/constants/dashboard'
import type { DashboardChatRow } from '#api/types/interfaces/dashboard-ask'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { notFound, refused } from '#api/lib/dashboard/errors'
import { isoOf, removedOf } from '#api/lib/dashboard/page'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

const chatFile = z.object({
  name: z.string().trim().min(1).max(DASHBOARD_ASK_FILE_NAME_MAX).describe('The name of the file.'),
  size: z.number().int().min(0).describe('Its size, in bytes.'),
})

const chatStep = z.object({
  call: z.string().max(DASHBOARD_ASK_CALL_MAX).describe('The method that was run.'),
  title: z.string().max(DASHBOARD_TEXT_MAX).describe('The method in a few words.'),
  ok: z.boolean().describe('Whether it worked.'),
})

const chatChange = z.object({
  call: z.string().max(DASHBOARD_ASK_CALL_MAX).describe('The method the assistant proposed.'),
  title: z.string().max(DASHBOARD_TEXT_MAX).describe('The method in a few words.'),
  description: z.string().max(DASHBOARD_ASK_TEXT_MAX).describe('What running it does.'),
  effect: z
    .nativeEnum({ ...DASHBOARD_EFFECTS })
    .describe('What it does to your data: `write`, `send` or `destroy`.'),
  input: z
    .record(z.string(), z.unknown())
    .refine(
      (input) => JSON.stringify(input).length <= DASHBOARD_CHAT_INPUT_MAX,
      DASHBOARD_CHAT_INPUT_LARGE,
    )
    .describe('The input it is run with.'),
  shown: z
    .record(z.string(), z.unknown())
    .refine(
      (shown) => JSON.stringify(shown).length <= DASHBOARD_CHAT_SHOWN_MAX,
      DASHBOARD_CHAT_INPUT_LARGE,
    )
    .optional()
    .describe('What the proposal showed beside its input, such as who an email goes to.'),
  batch: z
    .array(z.record(z.string(), z.unknown()))
    .max(DASHBOARD_ASK_BATCH_MAX)
    .refine(
      (batch) => JSON.stringify(batch).length <= DASHBOARD_CHAT_INPUT_MAX,
      DASHBOARD_CHAT_INPUT_LARGE,
    )
    .optional()
    .describe('Every input of a batch, in order, when the change was proposed for several.'),
  state: z
    .nativeEnum({ ...DASHBOARD_CHANGE_STATES })
    .describe('Where the proposal stands: `waiting`, `busy`, `done`, `dismissed` or `failed`.'),
  fault: z
    .string()
    .max(DASHBOARD_CHAT_FAULT_MAX)
    .optional()
    .describe('Why it failed, when it did.'),
})

const chatEntry = z.object({
  id: z.string().min(1).max(DASHBOARD_ID_MAX).describe('An id for the entry, unique in the chat.'),
  role: z.nativeEnum({ ...DASHBOARD_ASK_ROLES }).describe('Who said it: `user` or `assistant`.'),
  text: z.string().max(DASHBOARD_ASK_TEXT_MAX).optional().describe('What was said.'),
  files: z
    .array(chatFile)
    .max(DASHBOARD_ASK_FILES_MAX)
    .optional()
    .describe(
      'The files that came with this question: their names and sizes, never what they held.',
    ),
  steps: z
    .array(chatStep)
    .max(DASHBOARD_CHAT_STEPS_MAX)
    .optional()
    .describe('The methods that were run for this answer.'),
  change: chatChange.optional().describe('The change that was proposed with this answer.'),
  fault: z
    .string()
    .max(DASHBOARD_CHAT_FAULT_MAX)
    .optional()
    .describe('Why the answer failed, when it did.'),
  off: z
    .boolean()
    .optional()
    .describe('Whether the assistant was not connected when this was asked.'),
})

export const chatSaveInput = z.object({
  id: dashboardId
    .optional()
    .describe('The id of the chat to save over. Without it a new chat is made.'),
  entries: z
    .array(chatEntry)
    .min(1)
    .max(DASHBOARD_CHAT_ENTRIES_MAX)
    .describe('The whole conversation, oldest first.'),
})

export const chatSummaryView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.CHAT),
  id: z.string().describe('The id of the chat.'),
  title: z.string().describe('The first question, shortened.'),
  updatedAt: dashboardTime.describe('When the chat was last saved.'),
  createdAt: dashboardTime.describe('When the chat was started.'),
})

export const chatView = chatSummaryView.extend({
  entries: z.array(chatEntry).describe('The whole conversation, oldest first.'),
})

export const chatListView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.LIST),
  data: z.array(chatSummaryView).describe('The chats of the person asking, newest first.'),
})

const noInput = z.object({})

const personOf = (context: DashboardContext): string => {
  if (!context.actor.userId) throw refused(DASHBOARD_REFUSALS.CHAT_PERSONAL)
  return context.actor.userId
}

const chatsOf = async (context: DashboardContext, userId: string): Promise<DashboardChatRow[]> =>
  (
    await context.store.rows(DASHBOARD_COLLECTIONS.CHATS, {
      workspaceId: context.actor.workspaceId,
      filters: { userId },
      limit: Number.MAX_SAFE_INTEGER,
      offset: 0,
    })
  ).toSorted((left, right) => right.updatedAt - left.updatedAt)

const chatOf = async (context: DashboardContext, id: string): Promise<DashboardChatRow> => {
  const userId = personOf(context)
  const row = await context.store.get(DASHBOARD_COLLECTIONS.CHATS, context.actor.workspaceId, id)
  if (!row || row.userId !== userId) throw notFound(DASHBOARD_OBJECTS.CHAT, id)
  return row
}

const summaryOf = (row: DashboardChatRow): z.input<typeof chatSummaryView> => ({
  object: DASHBOARD_OBJECTS.CHAT,
  id: row.id,
  title: row.title,
  updatedAt: isoOf(row.updatedAt),
  createdAt: isoOf(row.createdAt),
})

export const listChats = async (context: DashboardContext) => ({
  object: DASHBOARD_OBJECTS.LIST,
  data: (await chatsOf(context, personOf(context))).map(summaryOf),
})

export const getChat = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await chatOf(context, input.id)
  return { ...summaryOf(row), entries: row.entries }
}

export const saveChat = async (
  context: DashboardContext,
  input: z.output<typeof chatSaveInput>,
) => {
  const userId = personOf(context)
  const now = context.ports.now()
  const known = input.id ? await chatOf(context, input.id) : null
  const first = input.entries.find((entry) => entry.role === DASHBOARD_ASK_ROLES.USER)
  const next: DashboardChatRow = {
    id: known?.id ?? context.ports.id(DASHBOARD_ID_PREFIXES.CHAT),
    workspaceId: context.actor.workspaceId,
    createdAt: known?.createdAt ?? now,
    updatedAt: now,
    userId,
    title: (first?.text ?? DASHBOARD_CHAT_UNTITLED).slice(0, DASHBOARD_CHAT_TITLE_MAX),
    entries: input.entries,
  }
  const row = known
    ? await context.store.replace(DASHBOARD_COLLECTIONS.CHATS, next)
    : await context.store.put(DASHBOARD_COLLECTIONS.CHATS, next)
  if (!row) throw notFound(DASHBOARD_OBJECTS.CHAT, next.id)
  if (!known) {
    const extra = (await chatsOf(context, userId)).slice(DASHBOARD_CHATS_KEPT)
    await context.store.removeMany(
      DASHBOARD_COLLECTIONS.CHATS,
      row.workspaceId,
      extra.map((old) => old.id),
    )
  }
  return summaryOf(row)
}

export const forgetChat = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await chatOf(context, input.id)
  await context.store.remove(DASHBOARD_COLLECTIONS.CHATS, row.workspaceId, row.id)
  return removedOf(DASHBOARD_OBJECTS.CHAT, row.id)
}

export const askChats = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.ASK,
  call: DASHBOARD_CALLS.CHATS,
  title: 'List chats',
  description: 'The chats the signed-in person kept with the assistant in the workspace the request acts in, the latest first. It answers a signed-in person only.',
  ask: 'What did I ask before?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.WORKSPACE_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_ASK_CHATS },
  input: noInput,
  output: chatListView,
  sample: {},
  run: listChats,
})

export const askChat = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.ASK,
  call: DASHBOARD_CALLS.CHAT,
  title: 'Retrieve chat',
  description: 'One kept chat with everything that was said in it. It answers a signed-in person only.',
  ask: 'Open my last chat.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.WORKSPACE_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_ASK_CHAT },
  input: byId,
  output: chatView,
  sample: { id: 'chat_01' },
  run: getChat,
})

export const askSave = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.ASK,
  call: DASHBOARD_CALLS.SAVE,
  title: 'Keep chat',
  description:
    'Keeps a chat for the signed-in person: a new one, or with an id the whole of an earlier one again. The fifty latest are kept. It answers a signed-in person only.',
  ask: 'Keep this chat.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.WORKSPACE_READ,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_ASK_CHATS },
  input: chatSaveInput,
  output: chatSummaryView,
  sample: {
    entries: [
      {
        id: 'prompt-1',
        role: DASHBOARD_ASK_ROLES.USER,
        text: 'Which domains are not verified yet?',
      },
    ],
  },
  run: saveChat,
})

export const askForget = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.ASK,
  call: DASHBOARD_CALLS.FORGET,
  title: 'Forget chat',
  description: 'Deletes one kept chat for good. It answers a signed-in person only.',
  ask: 'Forget that chat.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.WORKSPACE_READ,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_ASK_CHAT },
  input: byId,
  output: removedView,
  sample: { id: 'chat_01' },
  run: forgetChat,
})
