import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { dashboardToolOf } from '#api/lib/dashboard/mcp'
import { dashboardToolMethods } from '#api/lib/dashboard/methods'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { demoSeed } from '#api/lib/dashboard/seed'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'

const DEMO: DashboardEnv = { DASHBOARD_DEMO: 'on', COOKIE_DOMAIN: 'localhost' }
const MAIL = { id: 'hello', kind: 'send_email', subject: 'Hello', text: 'Hi', from: 'Acme <hello@mail.example.com>' }
const JOINED = { kind: 'event', event: 'contact.created' }
const LEFT = { kind: 'event', event: 'contact.unsubscribed' }

const api = () => {
  const store = memoryDashboardStore(demoSeed(Date.now()))
  const app = dashboardGroupApp({ store: () => store, ports: () => dashboardPorts(), auth: () => null, platform: () => null })
  const send = async (method: string, path: string, body: unknown) => {
    const answer = await app.fetch(
      new Request(`http://localhost${path}`, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
      DEMO,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const tool = async (name: string, input: unknown, check = false) => {
    const params = { name, arguments: input, ...(check ? { _meta: { 'opensend/check': true } } : {}) }
    return (await send('POST', API_PATHS.DASHBOARD_MCP, { jsonrpc: '2.0', id: 1, method: 'tools/call', params })).body.result
  }
  return { send, tool }
}

const refusedFor = (result: any, words: string) => {
  expect(result.isError).toBe(true)
  expect(result.structuredContent.error.code).toBe('validation_error')
  expect(result.structuredContent.error.message).toContain(words)
}

describe('a tool never overrides an opt-out', () => {
  test('no tool offers a switch that leaves opt-outs aside', () => {
    const tools = dashboardToolMethods().map((method) => dashboardToolOf(method, 'https://opensend.sh'))
    expect(JSON.stringify(tools)).not.toContain('respectUnsubscribes')
    const create = JSON.stringify(tools.find((tool) => tool.name === 'automations_create'))
    expect(create).toContain('"enum":["unsubscribed"]')
    expect(create).not.toContain('"enum":["subscribed"')
  })

  test('refuses what the schema leaves out, on a call and on a check, and says why', async () => {
    const { tool } = api()
    for (const check of [false, true]) {
      refusedFor(await tool('automations_create', { name: 'A', settings: { respectUnsubscribes: false } }, check), 'respectUnsubscribes')
      refusedFor(
        await tool('automations_create', { name: 'A', steps: [{ id: 'back', kind: 'update_contact', subscription: 'subscribed' }] }, check),
        'subscription',
      )
      refusedFor(await tool('automations_create', { name: 'A', trigger: LEFT, steps: [MAIL] }, check), 'because they unsubscribed')
      refusedFor(await tool('automations_create', { name: 'A', trigger: JOINED, steps: [{ ...MAIL, to: '{{email}}' }] }, check), '{{email}}')
      refusedFor(
        await tool('automations_create', { name: 'A', trigger: JOINED, steps: [{ ...MAIL, to: '{{who}}', variables: { who: ' {{ email }}' } }] }, check),
        '{{email}}',
      )
    }
  })

  test('still makes the automations that leave people who said no alone', async () => {
    const { tool } = api()
    const inputs = [
      { name: 'Welcome', trigger: JOINED, steps: [MAIL], settings: { respectUnsubscribes: true } },
      { name: 'Out', trigger: JOINED, steps: [{ id: 'out', kind: 'update_contact', subscription: 'unsubscribed' }] },
      { name: 'Tell the team', trigger: LEFT, steps: [{ ...MAIL, to: 'team@example.com' }] },
      { name: 'Name them', trigger: LEFT, steps: [{ ...MAIL, to: 'team@example.com', variables: { who: '{{email}}' } }] },
    ]
    for (const input of inputs) expect((await tool('automations_create', input)).isError).toBe(false)
  })

  test('an update keeps what a person chose, and cannot choose it', async () => {
    const { send, tool } = api()
    const made = await send('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'Receipts', trigger: JOINED, steps: [MAIL], settings: { respectUnsubscribes: false } })
    expect(made.body.settings.respectUnsubscribes).toBe(false)
    const { id } = made.body
    refusedFor(await tool('automations_update', { id, settings: { respectUnsubscribes: false } }), 'respectUnsubscribes')
    refusedFor(await tool('automations_update', { id, trigger: LEFT }), 'because they unsubscribed')
    const renamed = await tool('automations_update', { id, name: 'Receipt', settings: { timezone: 'Europe/London' } })
    expect(renamed.isError).toBe(false)
    expect(renamed.structuredContent.settings).toMatchObject({ respectUnsubscribes: false, timezone: 'Europe/London' })
  })
})
