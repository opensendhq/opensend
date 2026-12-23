import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_PLATFORM_MAX_BYTES } from '#api/constants/dashboard-platform'
import {
  DASHBOARD_PUBLIC_REQUEST_MAX_MEGABYTES,
  DASHBOARD_REQUEST_MAX_MEGABYTES,
  dashboardRequestTooLarge,
} from '#api/constants/dashboard-requests'
import { MIB } from '#api/constants/images'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { demoSeed } from '#api/lib/dashboard/seed'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'

const ORIGIN = 'http://localhost:1111'
const PART = new TextEncoder().encode(' '.repeat(64 * 1024))
const BODY_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE', 'ALL'])
const SERVICE_PATHS = [
  API_PATHS.DASHBOARD_PLATFORM_EVENTS,
  API_PATHS.DASHBOARD_BILLING_EVENTS,
  API_PATHS.DASHBOARD_HOOK_POLAR,
  API_PATHS.DASHBOARD_HOOK_NEXTMAIL,
  API_PATHS.DASHBOARD_HOOK_NEXTMAIL_WORKSPACE,
  API_PATHS.DASHBOARD_HOOK_OPEN_EMAIL_MAIL,
  API_PATHS.DASHBOARD_HOOK_OPEN_EMAIL_WORKSPACE,
]
const NOBODY: DashboardEnv = { COOKIE_DOMAIN: 'localhost', APP_URL: ORIGIN }
const DEMO: DashboardEnv = { ...NOBODY, DASHBOARD_DEMO: 'on' }

const auth: any = {
  userOf: async () => null,
  handle: async (request: Request) => Response.json({ read: (await request.text()).length }),
}

const app = dashboardGroupApp({
  store: () => memoryDashboardStore(demoSeed(Date.now())),
  ports: () => dashboardPorts(),
  auth: () => auth,
  platform: () => null,
})

const endless = () => {
  const read = { bytes: 0 }
  const body = new ReadableStream<Uint8Array>({
    pull: (controller) => {
      if (read.bytes > 64 * MIB) return controller.close()
      read.bytes += PART.length
      controller.enqueue(PART)
    },
  })
  return { read, body }
}

const posted = async (method: string, path: string, env: DashboardEnv, headers = {}) => {
  const { read, body } = endless()
  const request = new Request(`http://localhost${path}`, {
    method: method === 'ALL' ? 'POST' : method,
    headers: { origin: ORIGIN, 'content-type': 'application/json', ...headers },
    body,
  })
  const answer = await app.fetch(request, env)
  return { status: answer.status, text: await answer.text(), megabytes: read.bytes / MIB }
}

const lineOf = (method: string, path: string): string =>
  `${method} ${path.replace(/:\w+/g, 'a').replace('*', 'a')}`
const services = SERVICE_PATHS.map((path) => lineOf('POST', path))
const strangers = [
  ...new Set(
    app.routes
      .filter(({ method, path }) => BODY_METHODS.has(method) && path !== '/*')
      .map(({ method, path }) => lineOf(method, path)),
  ),
].filter((line) => !services.includes(line))

describe('how much of a request is read', () => {
  test('every route with a body is looked at', () => {
    expect(strangers.length).toBeGreaterThan(100)
    for (const path of [
      API_PATHS.DASHBOARD_EMAILS,
      API_PATHS.DASHBOARD_MCP,
      API_PATHS.DASHBOARD_VISITS,
      API_PATHS.DASHBOARD_OAUTH_TOKEN,
      API_PATHS.DASHBOARD_SIGN_IN_SETUP,
    ]) {
      expect(strangers).toContain(`POST ${path}`)
    }
  })

  test('a stranger is read for a megabyte at most, on every route', async () => {
    const over: string[] = []
    for (const line of strangers) {
      const [method, path] = line.split(' ') as [string, string]
      const { status, megabytes } = await posted(method, path, NOBODY)
      if (status < 400 || megabytes > DASHBOARD_PUBLIC_REQUEST_MAX_MEGABYTES + 0.5) {
        over.push(`${line} answered ${status} after ${megabytes} MB`)
      }
    }
    expect(over).toEqual([])
  })

  test('a key that is wrong is told so, however large what it sent is', async () => {
    const headers = { authorization: 'Bearer os_not_a_key' }
    for (const path of [API_PATHS.DASHBOARD_EMAILS, API_PATHS.DASHBOARD_CONTACTS]) {
      const { status, text, megabytes } = await posted('POST', path, NOBODY, headers)
      expect(`${path} ${status}`).toBe(`${path} 401`)
      expect(text).not.toContain(dashboardRequestTooLarge(DASHBOARD_PUBLIC_REQUEST_MAX_MEGABYTES))
      expect(megabytes).toBeLessThanOrEqual(DASHBOARD_PUBLIC_REQUEST_MAX_MEGABYTES + 0.5)
    }
  })

  test('what a service posts is read for as much as one may post', async () => {
    const most = DASHBOARD_PLATFORM_MAX_BYTES / MIB
    for (const line of services) {
      const [method, path] = line.split(' ') as [string, string]
      const { status, megabytes } = await posted(method, path, NOBODY)
      expect(`${line} ${status >= 400} ${megabytes <= most + 0.5}`).toBe(`${line} true true`)
    }
  })

  test('someone who is known may send a full letter, and no more than the limit', async () => {
    const sent = await posted('POST', API_PATHS.DASHBOARD_EMAILS, DEMO)
    expect(sent.status).toBe(422)
    expect(sent.megabytes).toBeLessThan(DASHBOARD_REQUEST_MAX_MEGABYTES + 0.5)
    expect(sent.text).toContain(dashboardRequestTooLarge(DASHBOARD_REQUEST_MAX_MEGABYTES))
    const contents = Array.from({ length: 2 }, () => 'QUJD'.repeat(1_500_000))
    const attachments = contents.map((content, index) => ({ filename: `${index}.bin`, content }))
    const letter = { from: 'a@mail.example.com', to: 'test@delivered.example', subject: 'Hi', text: 'x' }
    const answer = await app.fetch(
      new Request(`http://localhost${API_PATHS.DASHBOARD_EMAILS}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...letter, attachments }),
      }),
      DEMO,
    )
    expect(await answer.text()).not.toContain('larger than')
  })

  test('a length that is said and too large is refused unread', async () => {
    const declared = { 'content-length': String(40 * MIB) }
    for (const env of [NOBODY, DEMO]) {
      const { status, megabytes } = await posted('POST', API_PATHS.DASHBOARD_EMAILS, env, declared)
      expect(status).toBe(422)
      expect(megabytes).toBeLessThan(0.5)
    }
  })
})
