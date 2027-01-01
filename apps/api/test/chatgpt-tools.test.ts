import { describe, expect, test } from 'bun:test'
import {
  CHATGPT_ADDING_METHODS,
  CHATGPT_REACHING_METHODS,
  CHATGPT_REWRITES,
  CHATGPT_STARTING_METHODS,
  CHATGPT_STARTS_NOTE,
  CHATGPT_TOOL_BYTES_MAX,
  CHATGPT_TOOL_NOTES,
  CHATGPT_TOOL_WORDING,
  CHATGPT_WITHHELD_METHODS,
  CHATGPT_WITHHELD_NAMESPACES,
} from '#api/constants/chatgpt-tools'
import { DASHBOARD_IMAGE_SAVING_METHODS } from '#api/constants/dashboard-images'
import { DASHBOARD_INBOX_FROM_NAME } from '#api/constants/dashboard-inboxes'
import { DASHBOARD_REFUSAL_DETAILS, DASHBOARD_REFUSAL_VARIANTS } from '#api/constants/dashboard-refusals'
import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { DASHBOARD_TEXT_SPENT } from '#api/constants/dashboard-text'
import { dashboardToolName } from '#api/lib/dashboard/catalog'
import { chatgptToolMethods } from '#api/lib/dashboard/chatgpt-tools'
import { refused } from '#api/lib/dashboard/errors'
import { dashboardRpcAnswer, dashboardToolOf } from '#api/lib/dashboard/mcp'
import { dashboardToolMethods } from '#api/lib/dashboard/methods'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { demoSeed } from '#api/lib/dashboard/seed'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import type { DashboardJsonSchema } from '#api/types/interfaces/dashboard-surfaces'

const SITE = 'https://opensend.sh'
const methods = chatgptToolMethods()
const tools = methods.map((method) => ({ method, tool: dashboardToolOf(method, SITE) }))
const everyMethod = dashboardToolMethods()
const offered = methods.map((method) => method.name)
const bytesOf = (value: unknown): number => Buffer.byteLength(JSON.stringify(value))

const fieldAt = (schema: DashboardJsonSchema, path: string[]): DashboardJsonSchema | undefined => {
  const [field = '', ...rest] = path
  const found = schema.properties?.[field]
  if (found) return rest.length === 0 ? found : fieldAt(found, rest)
  const inner = [schema.items, ...((schema.anyOf as unknown[]) ?? [])].filter(Boolean)
  return inner.map((entry) => fieldAt(entry as DashboardJsonSchema, path)).find(Boolean)
}

const patternsIn = (value: unknown): string[] =>
  value && typeof value === 'object'
    ? Object.entries(value).flatMap(([key, inner]) =>
        key === 'pattern' && typeof inner === 'string' ? [inner] : patternsIn(inner),
      )
    : []

const SHARED_ESCAPES = 'bBdDfnrsStvwWx'

const readByJavaScriptAlone = (pattern: string): boolean =>
  /\(\?[^:]/.test(pattern) ||
  [...pattern.matchAll(/\\(.)/gs)].some(
    ([, escaped = '']) => /[a-z]/i.test(escaped) && !SHARED_ESCAPES.includes(escaped),
  )

describe('the tools ChatGPT gets', () => {
  test('leaves out keys, payments, imports and who has access, and keeps the rest', () => {
    const left = everyMethod.map((method) => method.name).filter((name) => !offered.includes(name))
    expect(left.sort()).toEqual([
      'apiKeys.create',
      'apiKeys.enroll',
      'apiKeys.list',
      'apiKeys.remove',
      'billing.checkout',
      'billing.invoices',
      'billing.plans',
      'billing.portal',
      'images.upload',
      'imports.cancel',
      'imports.create',
      'imports.get',
      'imports.inspect',
      'imports.list',
      'members.invite',
      'members.remove',
      'members.update',
      'methods.list',
      'server.get',
      'server.inspect',
      'webhooks.create',
      'workspace.update',
    ])
  })

  test('names only methods and namespaces that exist, so a renamed one is not offered by mistake', () => {
    const names = everyMethod.map((method) => method.name)
    const namespaces = everyMethod.map((method) => method.namespace)
    for (const namespace of CHATGPT_WITHHELD_NAMESPACES) expect(namespaces).toContain(namespace)
    for (const name of CHATGPT_WITHHELD_METHODS) expect(names).toContain(name)
    for (const name of [...CHATGPT_ADDING_METHODS, ...CHATGPT_REACHING_METHODS, ...Object.keys(CHATGPT_TOOL_WORDING)]) {
      expect(offered).toContain(name)
    }
  })

  test('never sends the model to a tool it does not have', () => {
    const missing = everyMethod.filter((method) => !offered.includes(method.name))
    for (const { tool } of tools) {
      const text = JSON.stringify(tool)
      const named = missing.filter((method) => text.includes(dashboardToolName(method)) || text.includes(method.name))
      expect({ tool: tool.name, names: named.map((method) => method.name) }).toEqual({ tool: tool.name, names: [] })
    }
  })

  test('keeps every tool under the size ChatGPT takes', () => {
    for (const { tool } of tools) {
      const size = bytesOf({ name: tool.name, description: tool.description, inputSchema: tool.inputSchema })
      expect({ tool: tool.name, fits: size < CHATGPT_TOOL_BYTES_MAX }).toEqual({ tool: tool.name, fits: true })
    }
  })

  test('writes every pattern so that a checker in any language reads it', () => {
    const everyTool = [...tools.map(({ tool }) => tool), ...everyMethod.map((method) => dashboardToolOf(method, SITE))]
    const patterns = everyTool.flatMap(({ name, inputSchema }) =>
      patternsIn(inputSchema).map((pattern) => ({ name, pattern })),
    )
    expect(patterns.length).toBeGreaterThan(0)
    expect(patterns.filter(({ pattern }) => readByJavaScriptAlone(pattern))).toEqual([])
    expect(['^\\p{L}$', '^(?<name>a)$', '^\\u{1F600}$'].filter(readByJavaScriptAlone)).toHaveLength(3)
  })

  test('takes the same sender names in the tool as the API does', () => {
    const { tool } = tools.find(({ method }) => method.name === 'inboxes.create')!
    const written = new RegExp(String(fieldAt(tool.inputSchema, ['fromName'])!.pattern), 'u')
    const names = [...Array.from({ length: 0x3_00 }, (_, code) => `A${String.fromCodePoint(code)}b`), 'Ada \u{1F600}', '']
    expect(names.filter((name) => written.test(name) !== DASHBOARD_INBOX_FROM_NAME.test(name))).toEqual([])
    expect(names.filter((name) => !written.test(name))).toHaveLength(68)
  })

  test('says what cannot be taken back, and what reaches people outside', () => {
    for (const { method, tool } of tools) {
      const { readOnlyHint, destructiveHint, openWorldHint } = tool.annotations
      const adds = CHATGPT_ADDING_METHODS.includes(method.name)
      expect({ tool: tool.name, destructive: destructiveHint }).toEqual({ tool: tool.name, destructive: !readOnlyHint && !adds })
      if (method.effect === 'send') expect({ tool: tool.name, destructiveHint, openWorldHint }).toEqual({ tool: tool.name, destructiveHint: true, openWorldHint: true })
      if (CHATGPT_REACHING_METHODS.includes(method.name)) expect(openWorldHint).toBe(true)
      if (adds) expect([method.effect, method.http.method]).toEqual(['write', 'POST'])
    }
  })

  test('counts what fetches a file, or shows readers something, as reaching people and places outside', () => {
    const inside = tools.filter(({ tool }) => !tool.annotations.openWorldHint)
    expect(inside.map(({ method }) => method.name).filter((name) => DASHBOARD_IMAGE_SAVING_METHODS.includes(name))).toEqual([])
    const carrying = tools.filter(({ tool }) =>
      ['html', 'design', 'steps', 'attachments'].some((field) => tool.inputSchema.properties?.[field]),
    )
    const names = carrying.map(({ method }) => method.name)
    for (const name of ['templates.create', 'broadcasts.update', 'automations.update', 'drafts.create', 'drafts.update']) expect(names).toContain(name)
    expect(carrying.filter((entry) => inside.includes(entry)).map(({ method }) => method.name)).toEqual(['templates.render'])
    expect(inside.map(({ method }) => method.name)).not.toContain('topics.create')
    expect(inside.map(({ method }) => method.name)).not.toContain('topics.update')
  })

  test('says in the description why a tool reaches outside, where it would surprise', () => {
    for (const { method, tool } of tools) {
      const told = CHATGPT_TOOL_NOTES.filter(({ note }) => tool.description.includes(note))
      const owed = CHATGPT_TOOL_NOTES.filter((entry) => entry.methods.includes(method.name))
      expect({ tool: tool.name, told }).toEqual({ tool: tool.name, told: owed })
      if (owed.length > 0) expect(tool.annotations.openWorldHint).toBe(true)
    }
  })

  test('says when a tool can start an automation, which can email a person', () => {
    for (const { method, tool } of tools) {
      const starts = CHATGPT_STARTING_METHODS.includes(method.name)
      expect({ tool: tool.name, told: tool.description.endsWith(CHATGPT_STARTS_NOTE) }).toEqual({ tool: tool.name, told: starts })
    }
  })

  test('writes out in one automation tool what the other only names', () => {
    const schemaOf = (name: string) => tools.find(({ method }) => method.name === name)!.tool.inputSchema
    const create = schemaOf('automations.create')
    const update = schemaOf('automations.update')
    expect(fieldAt(create, ['steps', 'kind'])!.enum).toContain('send_email')
    expect(fieldAt(create, ['trigger', 'kind'])!.enum).toContain('event')
    expect(fieldAt(update, ['trigger', 'conditions', 'kind'])!.enum).toContain('group')
    expect(fieldAt(update, ['settings', 'timezone'])).toBeDefined()
    expect(JSON.stringify([create, update])).not.toContain('"respectUnsubscribes"')
  })

  test('says why a limit refused something, and never sells a larger plan', async () => {
    const signedInOnly: Set<string> = new Set([DASHBOARD_REFUSALS.WORKSPACE_PAID, DASHBOARD_REFUSALS.WORKSPACE_LIMIT, DASHBOARD_REFUSALS.ACCOUNT_PAID])
    const messages = [
      ...Object.entries(DASHBOARD_REFUSAL_DETAILS).flatMap(([code, { message }]) => (signedInOnly.has(code) ? [] : [message])),
      ...Object.values(DASHBOARD_REFUSAL_VARIANTS).flatMap((variants) => variants.map(({ message }) => message)),
      DASHBOARD_TEXT_SPENT.message,
    ]
    const tidied = messages.map((message) => CHATGPT_REWRITES.reduce((text, { from, to }) => text.replace(from, to), message))
    expect(tidied.filter((message) => /larger plan|paid plan|plan to buy|upgrade/i.test(message))).toEqual([])
    for (const { from } of CHATGPT_REWRITES) expect(messages.some((message) => message.includes(from))).toBe(true)
    expect(tidied).toContain('This workspace has every contact its plan allows. Remove some first.')

    const refusing = methods.map((method) => (method.name === 'contacts.create' ? { ...method, run: async () => { throw refused(DASHBOARD_REFUSALS.CONTACT_LIMIT) } } : method))
    const context = { actor: { scopes: refusing.map((method) => method.scope) }, store: memoryDashboardStore(demoSeed(Date.now())), ports: dashboardPorts() }
    const call = { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'contacts_create', arguments: { email: 'ana@example.com' } } }
    const answer = (await dashboardRpcAnswer(refusing, context as never, call)) as any
    expect(answer.result.isError).toBe(true)
    expect(answer.result.content[0].text).toBe('contact_limit: This workspace has every contact its plan allows. Remove some first.')
    expect(answer.result.structuredContent.error.message).toBe('This workspace has every contact its plan allows. Remove some first.')
  })

  test('leaves the tools of every other client as they are', () => {
    for (const method of everyMethod) {
      const { annotations, description } = dashboardToolOf(method, SITE)
      expect(annotations.destructiveHint).toBe(!annotations.readOnlyHint)
      for (const { note } of CHATGPT_TOOL_NOTES) expect(description).not.toContain(note)
    }
  })
})
