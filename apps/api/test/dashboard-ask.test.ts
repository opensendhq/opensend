import { describe, expect, test } from 'bun:test'
import { MockLanguageModelV3 } from 'ai/test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_READ_SCOPES, DASHBOARD_ROLE_SCOPES } from '#api/constants/dashboard'
import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { answerAsk, withoutSecrets } from '#api/lib/dashboard/ask'
import {
  DashboardError,
  dashboardErrorFrom,
  dashboardFaultOf,
  notFound,
  refused,
  refusedBecause,
} from '#api/lib/dashboard/errors'
import { getChat, listChats } from '#api/lib/dashboard/chats'
import { dashboardLocalTransport, dashboardMcpConnection } from '#api/lib/dashboard/mcp-client'
import { dashboardAskConnection, dashboardToolMethods } from '#api/lib/dashboard/methods'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { demoSeed } from '#api/lib/dashboard/seed'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type { DashboardEnv, DashboardPorts } from '#api/types/interfaces/dashboard'

const ORIGIN = 'http://localhost'
const ENV: DashboardEnv = { DASHBOARD_DEMO: 'on', COOKIE_DOMAIN: 'localhost' }

const OWNER: any = {
  kind: 'member',
  workspaceId: 'ws_demo',
  userId: 'usr_owner',
  keyId: null,
  name: 'An owner',
  email: 'owner@example.com',
  image: null,
  role: 'owner',
  scopes: DASHBOARD_ROLE_SCOPES.owner,
  domainId: null,
}

type Turn = { text?: string; calls?: Array<{ name: string; args: unknown }>; fail?: boolean }

type Generated = Awaited<ReturnType<MockLanguageModelV3['doGenerate']>>

const scripted = (turns: Turn[]) => {
  const seen: any[] = []
  const model = new MockLanguageModelV3({
    doGenerate: async (options): Promise<Generated> => {
      const turn = turns[Math.min(seen.length, turns.length - 1)]!
      seen.push(options)
      if (turn.fail) throw new Error('the provider is down')
      const content: Generated['content'] = []
      if (turn.text) content.push({ type: 'text', text: turn.text })
      for (const [index, call] of (turn.calls ?? []).entries()) {
        content.push({
          type: 'tool-call',
          toolCallId: `call_${seen.length}_${index}`,
          toolName: call.name,
          input: JSON.stringify(call.args),
        })
      }
      return {
        content,
        finishReason: { unified: turn.calls?.length ? 'tool-calls' : 'stop', raw: undefined },
        usage: {
          inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
          outputTokens: { total: 1, text: 1, reasoning: 0 },
        },
        warnings: [],
      }
    },
  })
  return { model, seen }
}

const asking = (turns: Turn[] | null, extra: Partial<DashboardPorts> = {}) => {
  const store = memoryDashboardStore(demoSeed(Date.now()))
  const script = turns ? scripted(turns) : null
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    model: script ? async () => script.model : null,
    ...extra,
  }
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => null, platform: () => null })
  const call = async (method: string, path: string, body?: unknown, token?: string) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: {
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      ENV,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const ask = (text: string, more: Record<string, unknown> = {}) =>
    call('POST', API_PATHS.DASHBOARD_ASK, { messages: [{ role: 'user', text }], ...more })
  return { store, ports, call, ask, seen: script?.seen ?? [] }
}

const toolResultsOf = (options: any): string =>
  JSON.stringify(options.prompt.filter((message: any) => message.role === 'tool'))

describe('ask on the dashboard group', () => {
  test('says it is not connected while no model is set, and looks nothing up', async () => {
    const { ask } = asking(null)
    const answer = await ask('Which domains are not verified yet?')
    expect(answer.status).toBe(409)
    expect(answer.body.error.code).toBe('ask_off')
  })

  test('answers a question by looking it up with the methods of the API', async () => {
    const { ask, call, seen } = asking([
      { calls: [{ name: 'domains_list', args: {} }] },
      { text: 'Two of your domains are verified.' },
    ])
    const answer = await ask('Which domains are verified?', { page: 'Domains' })
    expect(answer.status).toBe(200)
    expect(answer.body).toMatchObject({
      object: 'ask_answer',
      text: 'Two of your domains are verified.',
      steps: [{ call: 'domains.list', title: 'List domains', ok: true }],
      proposal: null,
      result: null,
    })
    const domains = (await call('GET', API_PATHS.DASHBOARD_DOMAINS)).body.data
    expect(toolResultsOf(seen[1])).toContain(domains[0].name)
    const system = JSON.stringify(seen[0].prompt[0])
    expect(system).toContain('They are on this page of the dashboard: Domains.')
    expect(system).toContain('Never say that a change was made')
    expect(seen[0].temperature).toBe(0)
    const offered = seen[0].tools.map((tool: any) => tool.name)
    expect(offered).toContain('emails_send')
    expect(offered).toContain('methods_list')
    expect(offered).not.toContain('ask_send')
    expect(seen[0].tools.find((tool: any) => tool.name === 'emails_send').inputSchema.$schema).toBeUndefined()
  })

  test('never carries out a change by asking: it comes back as a proposal', async () => {
    const { ask, call, seen } = asking([
      { calls: [{ name: 'api_keys_create', args: { name: 'Production', access: 'sending' } }] },
      { text: 'This creates a key that can only send.' },
    ])
    const before = (await call('GET', API_PATHS.DASHBOARD_API_KEYS)).body.data.length
    const answer = await ask('Create an API key for production')
    expect(answer.body.text).toBe('This creates a key that can only send.')
    expect(answer.body.steps).toEqual([])
    expect(answer.body.proposal).toMatchObject({
      call: 'apiKeys.create',
      title: 'Create API key',
      effect: 'write',
      input: { name: 'Production', access: 'sending' },
    })
    expect((await call('GET', API_PATHS.DASHBOARD_API_KEYS)).body.data.length).toBe(before)
    expect(toolResultsOf(seen[1])).toContain('waiting_for_confirmation')
  })

  test('carries the change out once it is sent back as run, without asking the model', async () => {
    const { call, seen } = asking([{ text: 'unused' }])
    const before = (await call('GET', API_PATHS.DASHBOARD_API_KEYS)).body.data.length
    const done = await call('POST', API_PATHS.DASHBOARD_ASK, {
      messages: [
        { role: 'user', text: 'Create an API key for production' },
        { role: 'assistant', text: 'This creates a key that can only send.' },
      ],
      run: { call: 'apiKeys.create', input: { name: 'Production', access: 'sending' } },
    })
    expect(done.status).toBe(200)
    expect(done.body.text).toBe('Done. Create API key.')
    expect(done.body.steps).toEqual([{ call: 'apiKeys.create', title: 'Create API key', ok: true }])
    expect(done.body.result.token).toMatch(/^os_/)
    expect((await call('GET', API_PATHS.DASHBOARD_API_KEYS)).body.data.length).toBe(before + 1)
    expect(seen.length).toBe(0)
  })

  test('refuses to run something that is not a change, and reports what the method refuses', async () => {
    const { call } = asking([{ text: 'unused' }])
    const read = await call('POST', API_PATHS.DASHBOARD_ASK, {
      messages: [],
      run: { call: 'domains.list', input: {} },
    })
    expect(read.status).toBe(422)
    expect(read.body.error.code).toBe('ask_change_unknown')
    const self = await call('POST', API_PATHS.DASHBOARD_ASK, {
      messages: [],
      run: { call: 'ask.send', input: { messages: [] } },
    })
    expect(self.body.error.code).toBe('ask_change_unknown')
    const invalid = await call('POST', API_PATHS.DASHBOARD_ASK, {
      messages: [],
      run: { call: 'apiKeys.create', input: { name: '' } },
    })
    expect(invalid.status).toBe(422)
    expect(invalid.body.error.code).toBe('validation_error')
  })

  test('tells the model when the input of a change is wrong, and proposes one change at a time', async () => {
    const { ask, seen } = asking([
      { calls: [{ name: 'api_keys_create', args: { name: '' } }] },
      {
        calls: [
          { name: 'api_keys_create', args: { name: 'First' } },
          { name: 'api_keys_create', args: { name: 'Second' } },
        ],
      },
      { text: 'I can create the first key.' },
    ])
    const answer = await ask('Create two keys')
    expect(toolResultsOf(seen[1])).toContain('validation_error')
    expect(answer.body.proposal.input).toEqual({ name: 'First' })
    expect(toolResultsOf(seen[2])).toContain('One change at a time')
  })

  test('reports a failed lookup to the model and marks the step', async () => {
    const { ask, seen } = asking([
      { calls: [{ name: 'domains_get', args: { id: 'dom_nothing' } }] },
      { text: 'There is no such domain.' },
    ])
    const answer = await ask('Check dom_nothing')
    expect(answer.body.steps).toEqual([{ call: 'domains.get', title: 'Retrieve domain', ok: false }])
    expect(toolResultsOf(seen[1])).toContain('not_found')
  })

  test('says the assistant did not answer when the provider fails', async () => {
    const { ask } = asking([{ fail: true }])
    const answer = await ask('Anything')
    expect(answer.status).toBe(503)
    expect(answer.body.error.code).toBe('ask_unreachable')
  })

  test('wants the last message to be the question', async () => {
    const { call } = asking([{ text: 'unused' }])
    const answer = await call('POST', API_PATHS.DASHBOARD_ASK, {
      messages: [
        { role: 'user', text: 'Hello' },
        { role: 'assistant', text: 'Hi' },
      ],
    })
    expect(answer.status).toBe(422)
    expect(answer.body.error.code).toBe('validation_error')
  })

  test('drops what came before the first question, so a cut conversation still starts with the user', async () => {
    const { call, seen } = asking([{ text: 'Fine.' }])
    await call('POST', API_PATHS.DASHBOARD_ASK, {
      messages: [
        { role: 'assistant', text: 'An answer whose question was cut off' },
        { role: 'user', text: 'And now?' },
      ],
    })
    const roles = seen[0].prompt.map((message: any) => message.role)
    expect(roles).toEqual(['system', 'user'])
  })

  test('stops a workspace that asks too much in an hour', async () => {
    const { ask } = asking([{ text: 'Fine.' }])
    let last = await ask('One')
    for (let index = 0; index < 120; index += 1) last = await ask('Again')
    expect(last.status).toBe(429)
    expect(last.body.error.code).toBe('ask_busy')
    expect(last.body.error.type).toBe('rate_limit_error')
  })

  test('offers a reader only what a reader may do, and a sending key may not ask at all', async () => {
    const { store, ports, call, seen } = asking([{ text: 'Fine.' }])
    await answerAsk(
      {
        actor: {
          kind: 'member',
          workspaceId: 'ws_demo',
          userId: 'usr_viewer',
          keyId: null,
          name: 'A viewer',
          email: 'viewer@example.com',
          image: null,
          role: 'viewer',
          scopes: DASHBOARD_READ_SCOPES,
          domainId: null,
        } as any,
        store,
        ports,
      },
      { messages: [{ role: 'user', text: 'What can I do?' }] },
      dashboardAskConnection,
    )
    const offered: string[] = seen[0].tools.map((tool: any) => tool.name)
    expect(offered).toContain('domains_list')
    expect(offered).not.toContain('emails_send')
    expect(offered).not.toContain('api_keys_create')
    expect(offered).not.toContain('members_invite')

    const key = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Sender', access: 'sending' })
    const refused = await call(
      'POST',
      API_PATHS.DASHBOARD_ASK,
      { messages: [{ role: 'user', text: 'Hello' }] },
      key.body.token,
    )
    expect(refused.status).toBe(403)
  })

  test('is a client of the MCP layer: it is offered exactly the tools that layer lists, as it lists them', async () => {
    const { ask, call, seen } = asking([{ text: 'Fine.' }])
    await ask('What can you do?')
    const listed = (await call('POST', API_PATHS.DASHBOARD_MCP, { jsonrpc: '2.0', id: 1, method: 'tools/list' })).body.result.tools
    const offered: any[] = seen[0].tools
    expect(offered.map((tool) => tool.name).sort()).toEqual(listed.map((tool: any) => tool.name).sort())
    expect(offered).toHaveLength(dashboardToolMethods().length)
    for (const tool of listed) {
      const given = offered.find((candidate) => candidate.name === tool.name)
      expect(tool.inputSchema.$schema).toBeUndefined()
      expect({ name: tool.name, parameters: given.inputSchema }).toEqual({ name: tool.name, parameters: tool.inputSchema })
      expect(given.description).toBe(`${tool.title}. ${tool.description}`)
    }
    const started = (await call('POST', API_PATHS.DASHBOARD_MCP, { jsonrpc: '2.0', id: 2, method: 'initialize' })).body.result
    expect(JSON.stringify(seen[0].prompt[0])).toContain(started.instructions)
  })

  test('plugs itself: whatever its connection lists is what it can use, and nothing else', async () => {
    const { store, ports, seen } = asking([
      { calls: [{ name: 'domains_list', args: {} }] },
      { text: 'Fine.' },
    ])
    const few = dashboardToolMethods().filter((method) => ['domains.list', 'domains.create'].includes(method.name))
    const frames: any[] = []
    const answer = await answerAsk(
      { actor: OWNER, store, ports },
      { messages: [{ role: 'user', text: 'Which domains do I have?' }] },
      (context) =>
        dashboardMcpConnection(async (message) => {
          frames.push(message)
          return dashboardLocalTransport(few, context)(message)
        }),
    )
    expect(seen[0].tools.map((tool: any) => tool.name).sort()).toEqual(['domains_create', 'domains_list'])
    expect(answer.steps).toEqual([{ call: 'domains.list', title: 'List domains', ok: true }])
    expect(frames.map((frame) => frame.method)).toEqual([
      'initialize',
      'notifications/initialized',
      'tools/list',
      'tools/call',
    ])
    expect(frames[3].params).toEqual({ name: 'domains_list', arguments: {} })
  })

  test('asks the layer to check a change before it proposes it, and runs it there once confirmed', async () => {
    const { store, ports } = asking([
      { calls: [{ name: 'domains_create', args: { name: 'fresh.example.com' } }] },
      { text: 'This adds the domain.' },
    ])
    const frames: any[] = []
    const connect = (context: any) =>
      dashboardMcpConnection(async (message) => {
        frames.push(message)
        return dashboardLocalTransport(dashboardToolMethods(), context)(message)
      })
    const context = { actor: OWNER, store, ports }
    const asked = await answerAsk(context, { messages: [{ role: 'user', text: 'Add fresh.example.com' }] }, connect)
    expect(asked.proposal).toMatchObject({ call: 'domains.create', effect: 'write', input: { name: 'fresh.example.com' } })
    const checks = frames.filter((frame) => frame.method === 'tools/call')
    expect(checks).toHaveLength(1)
    expect(checks[0].params).toEqual({
      name: 'domains_create',
      arguments: { name: 'fresh.example.com' },
      _meta: { 'opensend/check': true },
    })
    const before = (await store.list('domains', { workspaceId: 'ws_demo', limit: 100, offset: 0 })).total
    frames.length = 0
    const done = await answerAsk(context, { messages: [], run: { call: 'domains.create', input: { name: 'fresh.example.com' } } }, connect)
    expect(done.result).toMatchObject({ object: 'domain', name: 'fresh.example.com' })
    expect(frames.at(-1).params).toEqual({ name: 'domains_create', arguments: { name: 'fresh.example.com' } })
    expect((await store.list('domains', { workspaceId: 'ws_demo', limit: 100, offset: 0 })).total).toBe(before + 1)
    const again = await answerAsk(context, { messages: [], run: { call: 'domains.create', input: { name: 'fresh.example.com' } } }, connect).catch((error) => error)
    expect(again).toBeInstanceOf(DashboardError)
    expect({ code: again.code, status: again.status, key: again.messageKey }).toEqual({
      code: 'domain_taken',
      status: refused('domain_taken').status,
      key: refused('domain_taken').messageKey,
    })
  })

  test('rebuilds every refusal that comes back through the layer as the error it was', () => {
    for (const code of Object.values(DASHBOARD_REFUSALS)) {
      for (const original of [refused(code), refusedBecause(code, 'Because of this.')]) {
        const rebuilt = dashboardErrorFrom(dashboardFaultOf(original))
        expect({
          code: rebuilt.code,
          kind: rebuilt.kind,
          status: rebuilt.status,
          message: rebuilt.message,
          key: rebuilt.messageKey,
          params: rebuilt.params,
        }).toEqual({
          code: original.code,
          kind: original.kind,
          status: original.status,
          message: original.message,
          key: original.messageKey,
          params: original.params,
        })
      }
    }
    expect(dashboardErrorFrom(dashboardFaultOf(notFound('domain', 'dom_x'))).status).toBe(404)
    expect(dashboardErrorFrom(null).status).toBe(500)
    expect(dashboardErrorFrom({ type: 'x', code: 'made_up', message: 'Hello' }).status).toBe(500)
  })

  test('keeps the assistant out of the tools an agent gets, and in the API reference', async () => {
    const { call } = asking([{ text: 'unused' }])
    const tools = await call('POST', API_PATHS.DASHBOARD_MCP, { jsonrpc: '2.0', id: 1, method: 'tools/list' })
    const names: string[] = tools.body.result.tools.map((tool: any) => tool.name)
    expect(names).toContain('emails_send')
    expect(names).not.toContain('ask_send')
    const methods = await call('GET', `${API_PATHS.DASHBOARD_METHODS}?namespace=ask`)
    expect(methods.body.data.map((method: any) => method.name)).toEqual(['ask.send', 'ask.chats', 'ask.chat', 'ask.save', 'ask.forget'])
  })

  test('keeps a chat for the person, without what a change returned, and lets them forget it', async () => {
    const { call } = asking(null)
    const entries = [
      { id: 'prompt-1', role: 'user', text: 'Create an API key for production' },
      {
        id: 'answer-1',
        role: 'assistant',
        text: 'This creates a key that can only send.',
        steps: [{ call: 'apiKeys.list', title: 'List API keys', ok: true }],
        change: {
          call: 'apiKeys.create',
          title: 'Create API key',
          description: 'Creates an API key.',
          effect: 'write',
          input: { name: 'Production' },
          state: 'done',
          result: { token: 'os_a_secret_that_must_not_be_kept' },
        },
      },
    ]
    const saved = await call('POST', API_PATHS.DASHBOARD_ASK_CHATS, { entries })
    expect(saved.status).toBe(200)
    expect(saved.body).toMatchObject({ object: 'chat', title: 'Create an API key for production' })
    const path = `${API_PATHS.DASHBOARD_ASK_CHATS}/${saved.body.id}`

    const kept = await call('GET', path)
    expect(kept.body.entries).toHaveLength(2)
    expect(kept.body.entries[1].change).toMatchObject({ call: 'apiKeys.create', state: 'done', input: { name: 'Production' } })
    expect(JSON.stringify(kept.body)).not.toContain('os_a_secret')

    const again = await call('POST', API_PATHS.DASHBOARD_ASK_CHATS, {
      id: saved.body.id,
      entries: [...entries, { id: 'prompt-2', role: 'user', text: 'Thanks' }],
    })
    expect(again.body.id).toBe(saved.body.id)
    expect((await call('GET', path)).body.entries).toHaveLength(3)
    const listed = await call('GET', API_PATHS.DASHBOARD_ASK_CHATS)
    expect(listed.body.data.map((chat: any) => chat.id)).toEqual([saved.body.id])

    const key = await call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Robot', access: 'full' })
    const robot = await call('GET', API_PATHS.DASHBOARD_ASK_CHATS, undefined, key.body.token)
    expect(robot.status).toBe(403)
    expect(robot.body.error.code).toBe('chat_personal')

    expect((await call('DELETE', path)).body).toEqual({ object: 'chat', id: saved.body.id, deleted: true })
    expect((await call('GET', path)).status).toBe(404)
    expect((await call('POST', API_PATHS.DASHBOARD_ASK_CHATS, { entries: [] })).status).toBe(422)
    expect((await call('POST', API_PATHS.DASHBOARD_ASK_CHATS, { id: 'chat_nothing', entries })).status).toBe(404)
  })

  test('shows a person only their own chats, and keeps the fifty latest', async () => {
    const { call, store, ports } = asking(null)
    const entry = (text: string) => [{ id: 'prompt-1', role: 'user', text }]
    for (let index = 0; index < 52; index += 1) {
      await call('POST', API_PATHS.DASHBOARD_ASK_CHATS, { entries: entry(`Question ${index}`) })
    }
    const mine = (await call('GET', API_PATHS.DASHBOARD_ASK_CHATS)).body.data
    expect(mine).toHaveLength(50)
    expect(mine.map((chat: any) => chat.title)).not.toContain('Question 0')

    const other = { kind: 'member', workspaceId: 'ws_demo', userId: 'usr_other', keyId: null, name: 'Other', email: 'other@example.com', image: null, role: 'member', scopes: DASHBOARD_READ_SCOPES, domainId: null } as any
    expect((await listChats({ actor: other, store, ports })).data).toEqual([])
    await expect(getChat({ actor: other, store, ports }, { id: mine[0].id })).rejects.toMatchObject({ code: 'not_found' })
  })

  test('keeps the chat methods away from the assistant and from agents', async () => {
    const { ask, call, seen } = asking([{ text: 'Fine.' }])
    await ask('Hello')
    const offered: string[] = seen[0].tools.map((tool: any) => tool.name)
    expect(offered.filter((name) => name.startsWith('ask_'))).toEqual([])
    const tools = await call('POST', API_PATHS.DASHBOARD_MCP, { jsonrpc: '2.0', id: 1, method: 'tools/list' })
    expect(tools.body.result.tools.filter((tool: any) => tool.name.startsWith('ask_'))).toEqual([])
  })

  test('hides anything that looks like a secret from what the model is shown', () => {
    expect(
      withoutSecrets({ id: 'wh_1', secret: 'whsec_abc', nested: [{ token: 'os_abc', name: 'kept' }] }),
    ).toEqual({ id: 'wh_1', secret: '[hidden]', nested: [{ token: '[hidden]', name: 'kept' }] })
  })
})
