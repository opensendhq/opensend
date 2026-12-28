import { MockLanguageModelV3 } from 'ai/test'
import { expect } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import type { DashboardPorts } from '#api/types/interfaces/dashboard'
import { inboxWorld, SUPPORT, WORKSPACE } from '#api-test/inbox-world'

type Generated = Awaited<ReturnType<MockLanguageModelV3['doGenerate']>>
export type Said = Record<string, unknown> | string | Error
export type Asked = { system: string; data: any; tokens: number | undefined }

export const inboxPath = (id: string) => fillPath(API_PATHS.DASHBOARD_INBOX, { id })
export const labelsPath = (id: string) => fillPath(API_PATHS.DASHBOARD_INBOX_LABELS, { id })
export const threadPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD, { id })
export const replyPath = (id: string) => fillPath(API_PATHS.DASHBOARD_THREAD_REPLY, { id })
export const draftPath = (id: string) => fillPath(API_PATHS.DASHBOARD_DRAFT, { id })
export const ALL = [
  'draft_reply',
  'forward_thread',
  'add_labels',
  'assign_thread',
  'mark_as_spam',
  'archive',
  'move_to_trash',
]
export const TOLD = 'Label what you can. Send legal questions to legal@acme.test. Grace Hopper takes refunds.'

export const scripted = (answers: Said[], before?: () => Promise<unknown>) => {
  const asked: Asked[] = []
  const model = new MockLanguageModelV3({
    doGenerate: async (options): Promise<Generated> => {
      const system = options.prompt.find((message) => message.role === 'system')?.content
      const user = options.prompt
        .filter((message) => message.role === 'user')
        .flatMap((message) => message.content.map((part: any) => part.text))
        .join('')
      const said = answers[Math.min(asked.length, answers.length - 1)] ?? {}
      asked.push({ system: String(system), data: JSON.parse(user), tokens: options.maxOutputTokens })
      await before?.()
      if (said instanceof Error) throw said
      return {
        content: [{ type: 'text', text: typeof said === 'string' ? said : JSON.stringify(said) }],
        finishReason: { unified: 'stop', raw: undefined },
        usage: {
          inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
          outputTokens: { total: 1, text: 1, reasoning: 0 },
        },
        warnings: [],
      }
    },
  })
  return { asked, model }
}

export const agentWorld = async (
  kind: string,
  answers: Said[],
  agent: Record<string, unknown> | null = { instructions: TOLD, actions: ALL },
) => {
  const meanwhile: { run: (() => Promise<unknown>) | undefined } = { run: undefined }
  const { asked, model } = scripted(answers, async () => meanwhile.run?.())
  const override: Partial<DashboardPorts> = { model: () => Promise.resolve(model) }
  const world = inboxWorld(kind, override)
  await world.linked()
  const made = await world.call('POST', API_PATHS.DASHBOARD_INBOXES, { address: SUPPORT, fromName: 'Acme' })
  expect(made.status).toBe(200)
  for (const name of ['Billing', 'Bug']) {
    expect((await world.call('POST', labelsPath(made.body.id), { name })).status).toBe(200)
  }
  if (agent) expect((await world.call('PATCH', inboxPath(made.body.id), { agent })).status).toBe(200)
  const arrive = (...letter: Parameters<typeof world.arrive>) => {
    world.pass(1_000)
    return world.arrive(...letter)
  }
  const thread = async (subject = 'Where is my order?') => {
    const row = (await world.threads()).find((held) => held.subject === subject)
    const found = await world.call('GET', threadPath(row?.id ?? 'none'))
    expect(found.status).toBe(200)
    return { ...found.body, lastEmailId: row!.lastEmailId }
  }
  const drafts = async () => (await world.call('GET', API_PATHS.DASHBOARD_DRAFTS)).body.data
  const waiting = async () =>
    (await world.store.rows('inbox_emails', { workspaceId: WORKSPACE, limit: 100, offset: 0 })).filter(
      (row) => row.step !== null || row.dueAt !== null,
    )
  return { ...world, arrive, made: made.body, asked, meanwhile, thread, drafts, waiting }
}
