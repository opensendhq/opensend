import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_INBOUND_BODY_CAUSES,
  DASHBOARD_INBOUND_BODY_REASONS,
} from '#api/constants/dashboard-inbound'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import {
  DASHBOARD_SECRET_LETTERS,
  DASHBOARD_SECRET_LETTER_TEXT_MAX,
  DASHBOARD_SYSTEM_LETTER_SAMPLES,
} from '#api/constants/dashboard-system-mail'
import { DASHBOARD_SYSTEM_SECRET_MASK } from '#api/constants/dashboard-system-mail-log'
import { fillPath } from '#api/constants/paths'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import { memoryFiles } from '#api/lib/dashboard/files'
import { dashboardAskConnection } from '#api/lib/dashboard/methods'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf, vaultOf } from '#api/lib/dashboard/ports'
import { maskedSubjectOf, secretLetterOf } from '#api/lib/dashboard/secret-letters'
import { signedWith } from '#api/lib/dashboard/seal'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { joinedInvitations } from '#api/testing/invitations'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardActor,
  DashboardEnv,
  DashboardPorts,
  DashboardSystemMail,
} from '#api/types/interfaces/dashboard'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const SECRET = 'a-secret-that-is-long-enough-for-tests-0123456789'
const OWNER_KEY = 'nm_live_owner'
const OWNER = 'owner@acme.example'
const HOOK = 'https://hooks.example.com/mail'
const PRIVATE = DASHBOARD_INBOUND_BODY_REASONS[DASHBOARD_INBOUND_BODY_CAUSES.PRIVATE]

const worldOf = (kind: string) => {
  const db = kind === 'd1' ? sqliteD1() : undefined
  const env: DashboardEnv = {
    AUTH_SECRET: SECRET,
    APP_URL: APP,
    API_URL: API,
    NEXTMAIL_API_KEY: OWNER_KEY,
    NEXTMAIL_API_URL: 'https://platform.test',
    MAIL_FROM: 'no-reply@opensend.test',
    ...(db ? { DB: db } : {}),
  }
  const store = db ? d1DashboardStore(db) : memoryDashboardStore()
  const api = fakePlatform(OWNER_KEY, Date.now)
  const outside: DashboardSystemMail[] = []
  const posts: string[] = []
  const receiving = new Map<string, string>()
  let arrivals = 0
  const base: DashboardPorts = {
    ...dashboardPorts(),
    firstPlan: DASHBOARD_PLANS.max,
    files: memoryFiles(),
    vault: vaultOf(SECRET),
    lookup: async () => [],
    post: async (_url, body) => {
      posts.push(body)
      return { status: 200 }
    },
  }
  const platform = dashboardPlatform(env, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const arrive = async (workspaceId: string, mail: DashboardSystemMail, more = {}) => {
    arrivals += 1
    const text = JSON.stringify({
      id: `evt_${arrivals}`,
      type: 'email.routed',
      createdAt: new Date().toISOString(),
      data: {
        routedMessageId: `rm_${arrivals}`,
        messageId: `<${arrivals}@opensend.test>`,
        from: 'no-reply@opensend.test',
        fromName: 'OpenSend',
        subject: mail.subject,
        to: mail.to,
        recipient: mail.to,
        size: 4096,
        spam: false,
        content: { text: mail.text, html: mail.html, truncated: false, attachments: [] },
        ...more,
      },
    })
    const headers = await api.signed(api.state.hooks[0]?.secret ?? 'none', text, Date.now())
    const answer = await app.fetch(
      new Request(`${API}${fillPath(API_PATHS.DASHBOARD_PLATFORM_EVENTS, { workspaceId })}`, {
        method: 'POST',
        headers,
        body: text,
      }),
      env,
    )
    expect(await answer.json()).toEqual({ outcome: 'accepted' })
  }
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, env, store),
    apiUrl: API,
    appUrl: APP,
    sign: (value) => signedWith(SECRET, value),
    mail: async (mail) => {
      const workspaceId = receiving.get(mail.to.split('@').pop() ?? '')
      outside.push(mail)
      if (workspaceId) await arrive(workspaceId, mail)
      return { accepted: true, detail: '' }
    },
  }
  const auth = createDashboardAuth(env, store, ports)
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => auth,
    platform: () => platform,
  })
  let browsers = 0
  const browser = () => {
    browsers += 1
    const address = `203.0.113.${browsers}`
    const jar = new Map<string, string>()
    return async (method: string, path: string, body?: unknown, more: Record<string, string> = {}) => {
      const answer = await app.fetch(
        new Request(`${API}${path}`, {
          method,
          headers: {
            origin: APP,
            'cf-connecting-ip': address,
            ...(body === undefined ? {} : { 'content-type': 'application/json' }),
            ...(jar.size ? { cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; ') } : {}),
            ...more,
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        }),
        env,
      )
      for (const cookie of answer.headers.getSetCookie()) {
        const [pair = ''] = cookie.split(';')
        const at = pair.indexOf('=')
        if (!pair.slice(at + 1) || /max-age=0/i.test(cookie)) jar.delete(pair.slice(0, at))
        else jar.set(pair.slice(0, at), pair.slice(at + 1))
      }
      const text = await answer.text()
      return { status: answer.status, body: text ? JSON.parse(text) : null }
    }
  }
  const codeFor = (to: string): string =>
    /\b(\d{6})\b/.exec(outside.findLast((mail) => mail.to === to)?.subject ?? '')?.[1] ?? ''
  const signIn = async (email: string) => {
    const call = browser()
    const asked = await call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in' })
    expect(asked.status).toBe(200)
    const done = await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email, otp: codeFor(email) })
    expect(done.status).toBe(200)
    return call
  }
  const received = async () => {
    const owner = await signIn(OWNER)
    const home = (await owner('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces[0].id as string
    expect((await owner('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'acme.example' })).status).toBe(200)
    receiving.set('acme.example', home)
    return { owner, home }
  }
  const letterFor = async (id: string) => {
    const sample = DASHBOARD_SYSTEM_LETTER_SAMPLES.find((entry) => entry.letter.id === id)!
    return systemLetterBody(sample.letter, systemBrandOf(ports), sample.values)
  }
  const letsIn = async (id: string) => {
    const sample = DASHBOARD_SYSTEM_LETTER_SAMPLES.find((entry) => entry.letter.id === id)!
    const body = await systemLetterBody({ ...sample.letter, hidden: [] }, systemBrandOf(ports), sample.values)
    return body.kept.text !== body.text
  }
  return { store, ports, posts, browser, signIn, codeFor, received, arrive, letterFor, letsIn }
}

test('every letter with a secret in it is known by its subject, and no other is', async () => {
  const { letterFor, letsIn } = worldOf('memory')
  for (const { letter } of DASHBOARD_SYSTEM_LETTER_SAMPLES) {
    const body = await letterFor(letter.id)
    const secret = await letsIn(letter.id)
    expect([letter.id, DASHBOARD_SECRET_LETTERS.includes(letter)]).toEqual([letter.id, secret])
    expect([letter.id, secretLetterOf(body.subject)?.id ?? null]).toEqual([
      letter.id,
      secret ? letter.id : null,
    ])
    for (const written of [
      `Fwd: ${body.subject}`,
      `[External] ${body.subject.toUpperCase()}`,
      body.subject.replaceAll(' ', '\r\n  '),
    ]) {
      expect(secretLetterOf(written)?.id ?? null).toBe(secret ? letter.id : null)
    }
    if (secret) expect(maskedSubjectOf(letter)).toBe(body.kept.subject)
  }
  for (const subject of ['', '481516 is your Acme sign-in code', 'Your OpenSend invoice']) {
    expect(secretLetterOf(subject)).toBeNull()
  }
})

describe.each(['memory', 'd1'])('letters with a secret that arrive in Received (%s)', (kind) => {
  test('nobody but the person a sign-in code was sent to can read it', async () => {
    const { store, ports, posts, browser, signIn, codeFor, received } = worldOf(kind)
    const { owner, home } = await received()
    const here = { 'x-workspace': home }
    const invited = await owner('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'intern@elsewhere.example', role: 'viewer' })
    expect(invited.status).toBe(200)
    const intern = await signIn('intern@elsewhere.example')
    await joinedInvitations(async (method, path, body) => intern(method, path, body))
    const key = (await owner('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'a program', access: 'full' })).body.token
    const hook = await owner('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: HOOK, events: ['email.received'] })
    expect(hook.status).toBe(200)

    const stranger = browser()
    const asked = await stranger('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email: OWNER, type: 'sign-in' })
    expect(asked.status).toBe(200)
    const code = codeFor(OWNER)
    expect(code).toMatch(/^\d{6}$/)

    const readers = [
      (path: string) => intern('GET', path, undefined, here),
      (path: string) => browser()('GET', path, undefined, { authorization: `Bearer ${key}` }),
    ]
    let id = ''
    for (const read of readers) {
      const list = await read(API_PATHS.DASHBOARD_INBOUND)
      expect(list.body.data).toHaveLength(1)
      id = list.body.data[0].id
      const one = await read(fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id }))
      expect(one.status).toBe(200)
      expect(one.body).toMatchObject({
        from: 'no-reply@opensend.test',
        to: OWNER,
        text: null,
        html: null,
        bodyReason: PRIVATE,
      })
      expect(one.body.subject).toStartWith(DASHBOARD_SYSTEM_SECRET_MASK)
      expect(JSON.stringify([list.body, one.body])).not.toContain(code)
    }
    const row = await store.get('inbound', home, id)
    expect(row?.sealedLetter).toBeString()
    expect(JSON.stringify(row)).not.toContain(code)
    expect(posts.some((body) => body.includes(id))).toBe(true)
    expect(posts.join('\n')).not.toContain(code)

    const mine = await owner('GET', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id }))
    expect(mine.body.subject).toStartWith(code)
    expect(mine.body.text).toContain(code)
    expect(mine.body).toMatchObject({ html: null, bodyReason: null })

    const actor: DashboardActor = {
      kind: 'session',
      workspaceId: home,
      userId: 'user_owner',
      keyId: null,
      name: 'Ada',
      email: OWNER,
      image: null,
      role: 'owner',
      scopes: ['emails:read'],
      domainId: null,
      mode: 'live',
    }
    const connection = await dashboardAskConnection({ actor, store, ports })
    const told = await connection.call('inbound_get', { id })
    expect(told.ok).toBe(true)
    expect(JSON.stringify(told)).not.toContain(code)
  })

  test('a code that lands in an inbox is masked in its thread, and shown to its own reader alone', async () => {
    const { store, browser, signIn, codeFor, received } = worldOf(kind)
    const { owner, home } = await received()
    const now = Date.now()
    await store.put('inboxes', {
      id: 'inb_owner',
      workspaceId: home,
      createdAt: now,
      updatedAt: now,
      address: OWNER,
      domain: 'acme.example',
      name: OWNER,
      fromName: null,
      agent: { instructions: null, tone: null, actions: [] },
      labels: [],
      receivingAddress: null,
      forwardedAt: null,
      blocked: [],
      editedAt: now,
      lastReceivedAt: null,
    })
    expect((await owner('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'intern@elsewhere.example', role: 'member' })).status).toBe(200)
    const intern = await signIn('intern@elsewhere.example')
    await joinedInvitations(async (method, path, body) => intern(method, path, body))
    const key = (await owner('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'a program', access: 'full' })).body.token

    await browser()('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email: OWNER, type: 'sign-in' })
    const code = codeFor(OWNER)
    expect(code).toMatch(/^\d{6}$/)
    const threads = await owner('GET', API_PATHS.DASHBOARD_THREADS)
    expect(threads.body.data).toHaveLength(1)
    expect(JSON.stringify(threads.body)).not.toContain(code)

    const path = fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id: threads.body.data[0].id })
    const mine = await owner('GET', path)
    expect(mine.body.data[0].text).toContain(code)
    expect(mine.body.data[0]).toMatchObject({ html: null, bodyReason: null })
    for (const read of [
      () => intern('GET', path, undefined, { 'x-workspace': home }),
      () => browser()('GET', path, undefined, { authorization: `Bearer ${key}` }),
    ]) {
      const other = await read()
      expect(other.status).toBe(200)
      expect(other.body.data[0]).toMatchObject({ text: null, html: null, bodyReason: PRIVATE })
      expect(JSON.stringify(other.body)).not.toContain(code)
    }
    const links = await store.rows('inbox_emails', { workspaceId: home, limit: 10, offset: 0 })
    expect(links).toHaveLength(1)
    expect(JSON.stringify(links)).not.toContain(code)
  })

  test('a link for a new password and an address code are kept private too, and other letters are not', async () => {
    const { store, received, arrive, letterFor } = worldOf(kind)
    const { owner, home } = await received()
    const arrived = async (id: string, to: string, more = {}) => {
      const letter = await letterFor(id)
      await arrive(home, { to, ...letter }, more)
      const list = await owner('GET', API_PATHS.DASHBOARD_INBOUND)
      const newest = list.body.data.find((row: any) => row.to === to)
      const one = await owner('GET', fillPath(API_PATHS.DASHBOARD_INBOUND_EMAIL, { id: newest.id }))
      return { letter, body: one.body, row: await store.get('inbound', home, newest.id) }
    }

    for (const id of ['password-reset', 'email-change-code']) {
      const { letter, body, row } = await arrived(id, `${id}@acme.example`)
      expect(body).toMatchObject({ subject: letter.kept.subject, text: null, html: null, bodyReason: PRIVATE })
      expect(row?.text).toBeNull()
      expect(row?.attachments).toEqual([])
    }

    const plain = await arrived('two-factor-on', 'plain@acme.example')
    expect(plain.body).toMatchObject({ subject: plain.letter.subject, text: plain.letter.text, bodyReason: null })
    expect(plain.row).not.toHaveProperty('sealedLetter')

    const files = {
      content: {
        text: 'x'.repeat(DASHBOARD_SECRET_LETTER_TEXT_MAX * 3),
        html: '<img src="cid:a">',
        attachments: [{ filename: 'a.pdf', mimeType: 'application/pdf', size: 3, url: 'https://files.example.com/a.pdf' }],
      },
      raw: { url: 'https://files.example.com/raw', size: 10 },
    }
    const forged = await arrived('sign-in-code', 'forged@acme.example', files)
    expect(forged.body).toMatchObject({ text: null, html: null, attachments: 0, files: [], bodyReason: PRIVATE })
    expect(forged.row?.raw ?? null).toBeNull()
    expect(forged.row!.sealedLetter!.length).toBeLessThan(DASHBOARD_SECRET_LETTER_TEXT_MAX * 3)
  })
})
