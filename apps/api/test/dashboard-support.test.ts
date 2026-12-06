import {
  DASHBOARD_SUPPORT_MESSAGE_MAX,
  DASHBOARD_SUPPORT_PER_ADDRESS,
  DASHBOARD_SUPPORT_PER_NETWORK,
  DASHBOARD_SUPPORT_TOPICS,
} from '#api/constants/dashboard-support'
import type {
  DashboardBotCheckPort,
  DashboardEnv,
  DashboardPorts,
  DashboardSystemMail,
} from '#api/types/interfaces/dashboard'
import { DASHBOARD_REFUSAL_DETAILS } from '#api/constants/dashboard-refusals'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { API_PATHS } from '#api/constants/api-paths'
import { describe, expect, test } from 'bun:test'
import { valuesOf } from '#api/constants/sets'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const SUPPORT = 'support@opensend.test'
const ENV: DashboardEnv = {
  AUTH_SECRET: 'a-secret-that-is-long-enough-for-tests-0123456789',
  APP_URL: APP,
  API_URL: API,
}

const letter = {
  name: 'Ada Lovelace',
  email: 'Ada@Example.com',
  topic: 'billing',
  message: 'I was charged twice for November. Can you look at it?',
}

type WorldOptions = {
  mail?: boolean
  accepted?: boolean
  support?: string | null
  botCheck?: DashboardBotCheckPort
}

const worldOf = (options: WorldOptions = {}) => {
  const store = memoryDashboardStore()
  const sent: DashboardSystemMail[] = []
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    mail:
      options.mail === false
        ? null
        : async (mail) => {
            if (options.accepted === false)
              return { accepted: false, detail: 'refused', providerId: null }
            sent.push(mail)
            return { accepted: true, detail: '', providerId: null }
          },
    support: options.support === undefined ? SUPPORT : options.support,
    botCheck: options.botCheck ?? null,
  }
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => null,
  })
  let callers = 0

  const call = async (method: string, body?: unknown, headers: Record<string, string> = {}) => {
    callers += 1
    const answer = await app.fetch(
      new Request(`${API}${API_PATHS.DASHBOARD_SUPPORT}`, {
        method,
        headers: {
          origin: APP,
          'cf-connecting-ip': `203.0.113.${callers}`,
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
          ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      ENV,
    )
    const text = await answer.text()
    return { status: answer.status, body: text ? JSON.parse(text) : null }
  }

  return { call, sent }
}

describe('the contact form of the public site', () => {
  test('says whether a message can be sent, and where one may write instead', async () => {
    expect((await worldOf().call('GET')).body).toEqual({
      open: true,
      email: SUPPORT,
      botCheck: null,
    })
    expect((await worldOf({ mail: false }).call('GET')).body).toEqual({
      open: false,
      email: SUPPORT,
      botCheck: null,
    })
    expect((await worldOf({ support: null }).call('GET')).body).toEqual({
      open: false,
      email: null,
      botCheck: null,
    })
    const checked = worldOf({
      botCheck: { siteKey: 'site-key', passes: async () => 'passed' },
    })
    expect((await checked.call('GET')).body.botCheck).toBe('site-key')
  })

  test('mails the message to the support address, with the writer as the address to reply to', async () => {
    const { call, sent } = worldOf()
    const answer = await call('POST', letter)
    expect(answer.status).toBe(200)
    expect(answer.body).toEqual({ sent: true })
    expect(sent).toHaveLength(1)
    const [mail] = sent
    expect(mail!.to).toBe(SUPPORT)
    expect(mail!.replyTo).toBe('ada@example.com')
    expect(mail!.subject).toContain('Billing')
    expect(mail!.subject).toContain('Ada Lovelace')
    expect(mail!.text.startsWith(letter.message)).toBe(true)
    expect(mail!.text).toContain('Ada Lovelace <ada@example.com>')
  })

  test('takes every topic the form offers', async () => {
    for (const topic of valuesOf(DASHBOARD_SUPPORT_TOPICS)) {
      const { call, sent } = worldOf()
      expect((await call('POST', { ...letter, topic })).status).toBe(200)
      expect(sent).toHaveLength(1)
    }
  })

  test('keeps a name on one line, so it cannot add a header', async () => {
    const { call, sent } = worldOf()
    const answer = await call('POST', { ...letter, name: 'Ada\r\nBcc: other@example.com' })
    expect(answer.status).toBe(200)
    expect(sent[0]!.subject).not.toMatch(/[\r\n]/)
    expect(sent[0]!.subject).toContain('Ada Bcc: other@example.com')
  })

  test('says which field is wrong', async () => {
    const { call, sent } = worldOf()
    const wrong: [Record<string, unknown>, string][] = [
      [{ ...letter, email: 'not-an-address' }, 'email'],
      [{ ...letter, message: 'Hi' }, 'message'],
      [{ ...letter, message: 'x'.repeat(DASHBOARD_SUPPORT_MESSAGE_MAX + 1) }, 'message'],
      [{ ...letter, topic: 'weather' }, 'topic'],
      [{ ...letter, name: '   ' }, 'name'],
    ]
    for (const [body, field] of wrong) {
      const answer = await call('POST', body)
      expect(answer.status).toBe(422)
      expect(answer.body.error.code).toBe('validation_error')
      expect(answer.body.error.message).toContain(field)
    }
    expect((await call('POST', undefined)).status).toBe(422)
    expect(sent).toHaveLength(0)
  })

  test('answers only its own site, and nobody who filled in the hidden field', async () => {
    const { call, sent } = worldOf()
    const elsewhere = await call('POST', letter, { origin: 'https://elsewhere.example' })
    expect(elsewhere.status).toBe(403)
    expect(elsewhere.body.error.code).toBe(DASHBOARD_REFUSALS.SUPPORT_REFUSED)
    const trapped = await call('POST', { ...letter, leaveBlank: 'https://spam.example' })
    expect(trapped.status).toBe(403)
    expect(trapped.body.error.code).toBe(DASHBOARD_REFUSALS.SUPPORT_REFUSED)
    expect(sent).toHaveLength(0)
  })

  test('asks the bot check when one is connected', async () => {
    const seen: [string, string | null][] = []
    const { call, sent } = worldOf({
      botCheck: {
        siteKey: 'site-key',
        passes: async (token, address) => {
          seen.push([token, address])
          return token === 'good' ? 'passed' : 'refused'
        },
      },
    })
    const without = await call('POST', letter)
    expect(without.status).toBe(403)
    expect(without.body.error.code).toBe(DASHBOARD_REFUSALS.SUPPORT_REFUSED)
    expect(sent).toHaveLength(0)
    const passed = await call('POST', letter, { 'x-bot-check': 'good' })
    expect(passed.status).toBe(200)
    expect(sent).toHaveLength(1)
    expect(seen[0]![0]).toBe('')
    expect(seen[1]![0]).toBe('good')
    expect(seen[1]![1]).toMatch(/^203\.0\.113\./)
  })

  test('stops one address, and one network, that writes too often', async () => {
    const address = worldOf()
    for (let index = 0; index < DASHBOARD_SUPPORT_PER_ADDRESS; index += 1) {
      expect((await address.call('POST', letter)).status).toBe(200)
    }
    const again = await address.call('POST', letter)
    expect(again.status).toBe(429)
    expect(again.body.error.code).toBe(DASHBOARD_REFUSALS.SUPPORT_BUSY)
    expect(address.sent).toHaveLength(DASHBOARD_SUPPORT_PER_ADDRESS)

    const network = worldOf()
    const fromOne = { 'cf-connecting-ip': '198.51.100.7' }
    for (let index = 0; index < DASHBOARD_SUPPORT_PER_NETWORK; index += 1) {
      const body = { ...letter, email: `writer${index}@example.com` }
      expect((await network.call('POST', body, fromOne)).status).toBe(200)
    }
    const more = await network.call('POST', { ...letter, email: 'another@example.com' }, fromOne)
    expect(more.status).toBe(429)
    expect(network.sent).toHaveLength(DASHBOARD_SUPPORT_PER_NETWORK)
  })

  test('says so when it is not connected, and when the mail service refuses', async () => {
    for (const world of [worldOf({ mail: false }), worldOf({ support: null })]) {
      const off = await world.call('POST', letter)
      expect(off.status).toBe(409)
      expect(off.body.error.code).toBe(DASHBOARD_REFUSALS.SUPPORT_OFF)
      expect(off.body.error.message).toBe(
        DASHBOARD_REFUSAL_DETAILS[DASHBOARD_REFUSALS.SUPPORT_OFF].message,
      )
    }
    const refused = await worldOf({ accepted: false }).call('POST', letter)
    expect(refused.status).toBe(503)
    expect(refused.body.error.code).toBe(DASHBOARD_REFUSALS.SUPPORT_UNDELIVERED)
  })
})
