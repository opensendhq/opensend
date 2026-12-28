import { beforeEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import {
  FAKE_RESEND_FULL_KEY,
  FAKE_RESEND_HOOK_SECRET,
  FAKE_RESEND_SENDING_KEY,
} from '#api/constants/fake-resend'
import { fillPath } from '#api/constants/paths'
import { fakeResend } from '#api/testing/fake-resend'
import { dashboardMethods } from '#api/lib/dashboard/methods'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { deliverTo } from '#api/lib/dashboard/webhook-delivery'
import { dashboardResendDialect } from '#api/lib/dashboard/resend-dialect'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import { Resend } from 'resend'

const ORIGIN = 'http://localhost'
const DEMO: DashboardEnv = { DASHBOARD_DEMO: 'on', COOKIE_DOMAIN: 'localhost' }
const CLOSED: DashboardEnv = { COOKIE_DOMAIN: 'localhost' }
const FROM = 'Acme <hello@mail.example.com>'

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

let makeStore = STORES.memory!

const appWith = (override: Partial<DashboardPorts> = {}) => {
  const store = makeStore()
  const ports: DashboardPorts = { ...dashboardPorts(), lookup: async () => [], ...override }
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => null, platform: () => null })
  const send = async (
    env: DashboardEnv,
    method: string,
    path: string,
    body?: unknown,
    headers: Record<string, string> = {},
  ) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: { ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...headers },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const resend = (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) =>
    send(DEMO, method, path, body, headers)
  return { app, store, ports, send, resend }
}

const letter = (extra: Record<string, unknown> = {}) => ({
  from: FROM,
  to: ['ada@example.com'],
  subject: 'Your receipt',
  html: '<p>Thanks</p>',
  ...extra,
})

describe.each(Object.keys(STORES))('the Resend dialect on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('takes an email in the shape the Resend SDK sends and answers in the shape it reads', async () => {
    const { resend, send } = appWith()
    const sent = await resend(
      'POST',
      API_PATHS.DASHBOARD_RESEND_EMAILS,
      letter({
        cc: 'grace@example.com',
        bcc: [],
        reply_to: ['help@mail.example.com'],
        text: 'Thanks',
        headers: { 'X-Entity-Ref-ID': '42' },
        tags: [
          { name: 'category', value: 'receipt' },
          { name: 'order', value: 1042 },
        ],
      }),
    )
    expect(sent.status).toBe(200)
    expect(Object.keys(sent.body)).toEqual(['id'])
    const read = await resend('GET', fillPath(API_PATHS.DASHBOARD_RESEND_EMAIL, { id: sent.body.id }))
    expect(read.status).toBe(200)
    expect(read.body).toMatchObject({
      object: 'email',
      id: sent.body.id,
      to: ['ada@example.com'],
      from: FROM,
      subject: 'Your receipt',
      html: '<p>Thanks</p>',
      text: 'Thanks',
      cc: ['grace@example.com'],
      bcc: null,
      reply_to: ['help@mail.example.com'],
      last_event: 'queued',
      scheduled_at: null,
      tags: [
        { name: 'category', value: 'receipt' },
        { name: 'order', value: '1042' },
      ],
    })
    expect(Number.isNaN(Date.parse(read.body.created_at))).toBe(false)
    const native = await send(DEMO, 'GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.id }))
    expect(native.body).toMatchObject({
      id: sent.body.id,
      replyTo: 'help@mail.example.com',
      headers: { 'X-Entity-Ref-ID': '42' },
      tags: { category: 'receipt', order: '1042' },
    })
  })

  test('answers errors with the names and the shape Resend uses', async () => {
    const { send, resend } = appWith()
    const nobody = await send(CLOSED, 'POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter())
    expect(nobody.status).toBe(401)
    expect(nobody.body).toMatchObject({ statusCode: 401, name: 'missing_api_key' })
    const unknown = await send(CLOSED, 'POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter(), {
      authorization: 'Bearer re_unknown_0123456789abcdefghij',
    })
    expect(unknown.status).toBe(403)
    expect(unknown.body).toMatchObject({ statusCode: 403, name: 'invalid_api_key' })
    const key = await send(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'CI' })
    const restricted = await send(CLOSED, 'GET', API_PATHS.DASHBOARD_RESEND_EMAILS, undefined, {
      authorization: `Bearer ${key.body.token}`,
    })
    expect(restricted.status).toBe(401)
    expect(restricted.body.name).toBe('restricted_api_key')
    const missing = await resend('GET', fillPath(API_PATHS.DASHBOARD_RESEND_EMAIL, { id: 'em_nope' }))
    expect(missing.status).toBe(404)
    expect(missing.body).toMatchObject({ statusCode: 404, name: 'not_found' })
    const wrong = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter({ reply_to: 'nope' }))
    expect(wrong.status).toBe(422)
    expect(wrong.body.name).toBe('validation_error')
    expect(wrong.body.message).toContain('reply_to')
    expect(wrong.body.message).not.toContain('replyTo')
    const bodiless = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter({ html: undefined }))
    expect(bodiless.body).toMatchObject({ statusCode: 422, name: 'missing_required_field' })
    const elsewhere = await resend('GET', `${API_PATHS.DASHBOARD_RESEND}/logs`)
    expect(elsewhere.status).toBe(404)
    expect(elsewhere.body.name).toBe('not_found')
    expect(elsewhere.body.message).toBe('GET /logs is not part of the Resend-compatible API here.')
    const garbled = await appWith().app.fetch(
      new Request(`${ORIGIN}${API_PATHS.DASHBOARD_RESEND_EMAILS}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{',
      }),
      DEMO,
    )
    expect(garbled.status).toBe(422)
    expect(((await garbled.json()) as any).name).toBe('validation_error')
  })

  test('takes topic_id on an email and in a batch, and answers an email nobody gets the way Resend does', async () => {
    const { resend, send } = appWith()
    const topic = (await send(DEMO, 'POST', API_PATHS.DASHBOARD_TOPICS, { name: 'Product news' })).body
    await send(DEMO, 'POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'ada@example.com' })
    await send(DEMO, 'POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'grace@example.com', topics: { [topic.id]: 'opt_out' } })
    const read = async (id: string) => (await resend('GET', fillPath(API_PATHS.DASHBOARD_RESEND_EMAIL, { id }))).body
    const both = letter({ to: ['ada@example.com', 'grace@example.com'], topic_id: topic.id })
    const nobody = letter({ to: ['grace@example.com'], topic_id: topic.id })

    const sent = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAILS, both)
    expect(sent.status).toBe(200)
    expect(Object.keys(sent.body)).toEqual(['id'])
    expect(await read(sent.body.id)).toMatchObject({ to: ['ada@example.com'], topic_id: topic.id, last_event: 'queued' })

    const unsent = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAILS, nobody)
    expect(unsent.status).toBe(200)
    expect(Object.keys(unsent.body)).toEqual(['id'])
    expect(await read(unsent.body.id)).toMatchObject({ to: ['grace@example.com'], topic_id: topic.id, last_event: 'failed' })

    const plain = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter())
    expect((await read(plain.body.id)).topic_id).toBeNull()
    const listed = await resend('GET', API_PATHS.DASHBOARD_RESEND_EMAILS)
    expect(listed.body.data.find((email: any) => email.id === sent.body.id).topic_id).toBe(topic.id)

    const unknown = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter({ topic_id: 'top_nope' }))
    expect(unknown.body).toMatchObject({ statusCode: 422, name: 'validation_error' })
    const wrong = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter({ topic_id: 7 }))
    expect(wrong.body).toMatchObject({ statusCode: 422, name: 'validation_error' })
    expect(wrong.body.message).toContain('topic_id')
    expect(wrong.body.message).not.toContain('topicId')

    const strict = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAIL_BATCH, [both, nobody])
    expect(strict.status).toBe(200)
    expect(strict.body.data).toHaveLength(2)
    expect(strict.body.errors).toBeUndefined()
    expect((await read(strict.body.data[1].id)).last_event).toBe('failed')
    const keptFailed = async () =>
      (await resend('GET', API_PATHS.DASHBOARD_RESEND_EMAILS)).body.data.filter(
        (email: any) => email.last_event === 'failed' && email.to.join() === 'grace@example.com',
      ).length
    const keptBefore = await keptFailed()
    const permissive = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAIL_BATCH, [nobody, letter({ subject: undefined }), both], {
      'x-batch-validation': 'permissive',
    })
    expect(permissive.status).toBe(200)
    expect(permissive.body.data).toHaveLength(1)
    expect(permissive.body.errors.map((error: any) => error.index)).toEqual([0, 1])
    expect(permissive.body.errors[0].message).toContain('gets the topic Product news')
    expect((await read(permissive.body.data[0].id)).to).toEqual(['ada@example.com'])
    expect(await keptFailed()).toBe(keptBefore + 1)
  })

  test('says what it cannot do instead of dropping it', async () => {
    const { resend } = appWith()
    const replies = await resend(
      'POST',
      API_PATHS.DASHBOARD_RESEND_EMAILS,
      letter({ reply_to: ['a@mail.example.com', 'b@mail.example.com'] }),
    )
    expect(replies.body).toMatchObject({ statusCode: 422, name: 'validation_error' })
    const listed = await resend('GET', API_PATHS.DASHBOARD_RESEND_EMAILS)
    expect(listed.body.data.some((email: any) => email.subject === 'Your receipt')).toBe(false)
  })

  test('shows a file in place by its content_id, renaming an id this API would refuse', async () => {
    const { resend, send } = appWith()
    const sent = await resend(
      'POST',
      API_PATHS.DASHBOARD_RESEND_EMAILS,
      letter({
        html: '<p><img src="cid:my logo.png"><img src="cid:badge"></p>',
        attachments: [
          { filename: 'logo.png', content: 'aGk=', content_id: '<my logo.png>' },
          { filename: 'badge.png', content: 'aGk=', contentId: 'badge' },
          { filename: 'copy.png', content: 'aGk=', content_id: 'BADGE' },
        ],
      }),
    )
    expect(sent.status).toBe(200)
    const native = await send(DEMO, 'GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.id }))
    expect(native.body.attachments).toEqual([
      { filename: 'logo.png', contentType: null, size: 2, contentId: 'my-logo.png' },
      { filename: 'badge.png', contentType: null, size: 2, contentId: 'badge' },
      { filename: 'copy.png', contentType: null, size: 2, contentId: null },
    ])
    expect(native.body.html).toContain('cid:my-logo.png')
    expect(native.body.html).not.toContain('cid:my logo.png')
  })

  test('takes a file as Base64, as bytes and as the Buffer the Node SDK serialises', async () => {
    const { resend, send } = appWith()
    const bytes = [...new TextEncoder().encode('hello')]
    const sent = await resend(
      'POST',
      API_PATHS.DASHBOARD_RESEND_EMAILS,
      letter({
        attachments: [
          { filename: 'a.txt', content: 'aGVs\nbG8=' },
          { filename: 'b.txt', content: { type: 'Buffer', data: bytes }, content_type: 'text/plain' },
          { filename: 'c.txt', content: bytes },
        ],
      }),
    )
    expect(sent.status).toBe(200)
    const native = await send(DEMO, 'GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.id }))
    expect(native.body.attachments).toEqual([
      { filename: 'a.txt', contentType: null, size: 5, contentId: null },
      { filename: 'b.txt', contentType: 'text/plain', size: 5, contentId: null },
      { filename: 'c.txt', contentType: null, size: 5, contentId: null },
    ])
  })

  test('schedules with a date or a phrase, moves the email and cancels it', async () => {
    const { resend } = appWith()
    const before = Date.now()
    const sent = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter({ scheduled_at: 'in 2 hours' }))
    expect(sent.status).toBe(200)
    const path = fillPath(API_PATHS.DASHBOARD_RESEND_EMAIL, { id: sent.body.id })
    const held = await resend('GET', path)
    expect(held.body.last_event).toBe('scheduled')
    const due = Date.parse(held.body.scheduled_at)
    expect(due).toBeGreaterThanOrEqual(before + 7_200_000)
    expect(due).toBeLessThan(Date.now() + 7_200_000 + 1000)
    const vague = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter({ scheduled_at: 'next tuesday' }))
    expect(vague.body).toMatchObject({ statusCode: 422, name: 'validation_error' })
    const at = new Date(Date.now() + 86_400_000).toISOString()
    const moved = await resend('PATCH', path, { scheduled_at: at })
    expect(moved.body).toEqual({ object: 'email', id: sent.body.id })
    expect((await resend('GET', path)).body.scheduled_at).toBe(at)
    const empty = await resend('PATCH', path, {})
    expect(empty.body).toMatchObject({ statusCode: 422, name: 'missing_required_field' })
    const canceled = await resend('POST', fillPath(API_PATHS.DASHBOARD_RESEND_EMAIL_CANCEL, { id: sent.body.id }))
    expect(canceled.body).toEqual({ object: 'email', id: sent.body.id })
    expect((await resend('GET', path)).body.last_event).toBe('canceled')
    const twice = await resend('POST', fillPath(API_PATHS.DASHBOARD_RESEND_EMAIL_CANCEL, { id: sent.body.id }))
    expect(twice.status).toBe(409)
    expect(twice.body.name).toBe('validation_error')
  })

  test('repeats safely with the Idempotency-Key header, whatever characters the key has', async () => {
    const { resend } = appWith()
    const key = { 'idempotency-key': 'welcome/ada@example.com 2026' }
    const first = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter(), key)
    const again = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter(), key)
    expect(first.status).toBe(200)
    expect(again.body.id).toBe(first.body.id)
    const other = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter({ subject: 'Another' }), key)
    expect(other.status).toBe(409)
    expect(other.body.name).toBe('invalid_idempotent_request')
    const long = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter(), {
      'idempotency-key': 'k'.repeat(257),
    })
    expect(long.body).toMatchObject({ statusCode: 400, name: 'invalid_idempotency_key' })
  })

  test('sends a batch, and in permissive mode sends what is right and lists what is not', async () => {
    const { resend } = appWith()
    const batch = [
      letter({ to: 'a@example.com' }),
      letter({ to: 'not an address' }),
      letter({ to: 'c@example.com', from: 'news@news.example.com' }),
      letter({ to: 'd@example.com', scheduled_at: 'in 1 hour' }),
      letter({ to: 'e@example.com' }),
    ]
    const strict = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAIL_BATCH, batch)
    expect(strict.status).toBe(422)
    expect(strict.body.name).toBe('validation_error')
    expect(strict.body.message).toContain('emails[1]')
    const nothing = await resend('GET', API_PATHS.DASHBOARD_RESEND_EMAILS)
    expect(nothing.body.data.some((email: any) => email.to[0] === 'a@example.com')).toBe(false)
    const refusedLater = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAIL_BATCH, [batch[0], batch[2]])
    expect(refusedLater.status).toBe(422)
    const permissive = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAIL_BATCH, batch, {
      'x-batch-validation': 'permissive',
    })
    expect(permissive.status).toBe(200)
    expect(permissive.body.data).toHaveLength(2)
    expect(permissive.body.errors.map((error: any) => error.index)).toEqual([1, 2, 3])
    expect(permissive.body.errors[0].message).toContain('to')
    const good = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAIL_BATCH, [batch[0], batch[4]])
    expect(good.status).toBe(200)
    expect(Object.keys(good.body)).toEqual(['data'])
    expect(good.body.data).toHaveLength(2)
    const sent = await resend('GET', fillPath(API_PATHS.DASHBOARD_RESEND_EMAIL, { id: good.body.data[1].id }))
    expect(sent.body.to).toEqual(['e@example.com'])
    const none = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAIL_BATCH, [])
    expect(none.body).toMatchObject({ statusCode: 422, name: 'validation_error' })
    const object = await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAIL_BATCH, { emails: batch })
    expect(object.body).toMatchObject({ statusCode: 422, name: 'validation_error' })
  })

  test('lists emails a page at a time with after and before', async () => {
    const { resend } = appWith()
    const made: string[] = []
    for (const to of ['one@example.com', 'two@example.com', 'three@example.com']) {
      made.push((await resend('POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter({ to }))).body.id)
    }
    const [oldest, middle, newest] = made
    const first = await resend('GET', `${API_PATHS.DASHBOARD_RESEND_EMAILS}?limit=2`)
    expect(first.body.object).toBe('list')
    expect(first.body.has_more).toBe(true)
    expect(first.body.data.map((email: any) => email.id)).toEqual([newest, middle])
    expect(Object.keys(first.body.data[0]).sort()).toEqual(
      ['bcc', 'cc', 'created_at', 'from', 'id', 'last_event', 'object', 'reply_to', 'scheduled_at', 'subject', 'to', 'topic_id'].sort(),
    )
    const next = await resend('GET', `${API_PATHS.DASHBOARD_RESEND_EMAILS}?limit=1&after=${middle}`)
    expect(next.body.data.map((email: any) => email.id)).toEqual([oldest])
    expect(next.body.has_more).toBe(true)
    const back = await resend('GET', `${API_PATHS.DASHBOARD_RESEND_EMAILS}?limit=5&before=${oldest}`)
    expect(back.body.data.map((email: any) => email.id)).toEqual([newest, middle])
    expect(back.body.has_more).toBe(false)
    const both = await resend('GET', `${API_PATHS.DASHBOARD_RESEND_EMAILS}?after=${middle}&before=${oldest}`)
    expect(both.body).toMatchObject({ statusCode: 422, name: 'validation_error' })
  })

  test('enrolls a key Resend knows, with the access it has there, and lets it sign requests', async () => {
    const source = fakeResend()
    const { send } = appWith({ read: source.read })
    const bearer = (token: string) => ({ authorization: `Bearer ${token}` })
    const before = await send(CLOSED, 'POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter(), bearer(FAKE_RESEND_FULL_KEY))
    expect(before.status).toBe(403)
    const full = await send(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEY_ENROLL, {
      name: 'Billing service',
      token: FAKE_RESEND_FULL_KEY,
    })
    expect(full.status).toBe(200)
    expect(full.body).toMatchObject({
      object: 'api_key',
      name: 'Billing service',
      access: 'full',
      preview: `re_...${FAKE_RESEND_FULL_KEY.slice(-4)}`,
      lastUsedAt: null,
    })
    expect('token' in full.body || 'hash' in full.body).toBe(false)
    expect(source.calls).toEqual([{ path: '/api-keys', token: FAKE_RESEND_FULL_KEY }])
    const sent = await send(CLOSED, 'POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter(), bearer(FAKE_RESEND_FULL_KEY))
    expect(sent.status).toBe(200)
    const native = await send(CLOSED, 'GET', API_PATHS.DASHBOARD_DOMAINS, undefined, bearer(FAKE_RESEND_FULL_KEY))
    expect(native.status).toBe(200)
    const sending = await send(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEY_ENROLL, {
      name: 'Marketing site',
      token: FAKE_RESEND_SENDING_KEY,
    })
    expect(sending.body.access).toBe('sending')
    const restricted = await send(CLOSED, 'GET', API_PATHS.DASHBOARD_RESEND_EMAILS, undefined, bearer(FAKE_RESEND_SENDING_KEY))
    expect(restricted.body.name).toBe('restricted_api_key')
    const allowed = await send(CLOSED, 'POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter(), bearer(FAKE_RESEND_SENDING_KEY))
    expect(allowed.status).toBe(200)
    const keys = await send(DEMO, 'GET', API_PATHS.DASHBOARD_API_KEYS)
    expect(keys.body.data.find((key: any) => key.id === full.body.id).lastUsedAt).not.toBeNull()
    const revoked = await send(DEMO, 'DELETE', fillPath(API_PATHS.DASHBOARD_API_KEY, { id: full.body.id }))
    expect(revoked.status).toBe(200)
    const after = await send(CLOSED, 'GET', API_PATHS.DASHBOARD_DOMAINS, undefined, bearer(FAKE_RESEND_FULL_KEY))
    expect(after.status).toBe(401)
  })

  test('refuses a key Resend does not know, a second copy, wider access and a guess', async () => {
    const source = fakeResend()
    const { send, store } = appWith({ read: source.read })
    const enroll = (body: Record<string, unknown>) => send(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEY_ENROLL, body)
    const count = async () =>
      (await store.list('api_keys', { workspaceId: 'ws_demo', limit: 100, offset: 0 })).total
    const start = await count()
    const unknown = await enroll({ name: 'Old', token: 're_0000000000000000000000000000' })
    expect(unknown.status).toBe(422)
    expect(unknown.body.error.code).toBe('key_unknown')
    const short = await enroll({ name: 'Short', token: 're_short' })
    expect(short.status).toBe(422)
    expect(short.body.error.message).toContain('token')
    const ours = await enroll({ name: 'Ours', token: 'os_0000000000000000000000000000' })
    expect(ours.status).toBe(422)
    const wider = await enroll({ name: 'Wide', token: FAKE_RESEND_SENDING_KEY, access: 'full' })
    expect(wider.status).toBe(422)
    expect(wider.body.error.code).toBe('key_wider')
    source.state.down = true
    const down = await enroll({ name: 'Down', token: FAKE_RESEND_FULL_KEY })
    expect(down.status).toBe(503)
    expect(down.body.error.code).toBe('source_unreachable')
    expect(await count()).toBe(start)
    source.state.down = false
    const narrowed = await enroll({ name: 'Narrow', token: FAKE_RESEND_FULL_KEY, access: 'sending' })
    expect(narrowed.body.access).toBe('sending')
    const twice = await enroll({ name: 'Again', token: FAKE_RESEND_FULL_KEY })
    expect(twice.status).toBe(409)
    expect(twice.body.error.code).toBe('key_enrolled')
    expect(await count()).toBe(start + 1)
    const stored = await store.list('api_keys', { workspaceId: 'ws_demo', limit: 100, offset: 0 })
    expect(JSON.stringify(stored.rows)).not.toContain(FAKE_RESEND_FULL_KEY)
  })

  test('never leaves two rows for one key when it is enrolled twice at the same moment', async () => {
    const source = fakeResend()
    const { send, store } = appWith({
      read: async (...given) => {
        await new Promise((resolve) => setTimeout(resolve, 20))
        return source.read(...given)
      },
    })
    const enroll = (name: string) =>
      send(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEY_ENROLL, { name, token: FAKE_RESEND_FULL_KEY })
    const both = await Promise.all([enroll('First'), enroll('Second')])
    const kept = both.filter((answer) => answer.status === 200)
    expect(kept.length).toBeLessThan(2)
    expect(both.filter((answer) => answer.body.error?.code === 'key_enrolled')).toHaveLength(2 - kept.length)
    const last = kept[0] ?? (await enroll('Third'))
    expect(last.status).toBe(200)
    await send(DEMO, 'DELETE', fillPath(API_PATHS.DASHBOARD_API_KEY, { id: last.body.id }))
    const closed = await send(CLOSED, 'GET', API_PATHS.DASHBOARD_DOMAINS, undefined, {
      authorization: `Bearer ${FAKE_RESEND_FULL_KEY}`,
    })
    expect(closed.status).toBe(401)
    const rows = await store.list('api_keys', { workspaceId: 'ws_demo', limit: 100, offset: 0 })
    expect(rows.rows.filter((row) => ['First', 'Second', 'Third'].includes(row.name))).toEqual([])
  })
})

describe.each(Object.keys(STORES))('a webhook in the Resend format on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  const hooked = () => {
    const posts: { url: string; body: string; headers: Record<string, string> }[] = []
    const world = appWith({
      post: async (url, body, headers) => {
        posts.push({ url, body, headers })
        return { status: 200 }
      },
    })
    const verified = (post: (typeof posts)[number], secret: string) =>
      new Resend('re_not_used').webhooks.verify({
        payload: post.body,
        headers: {
          id: post.headers['svix-id'] ?? '',
          timestamp: post.headers['svix-timestamp'] ?? '',
          signature: post.headers['svix-signature'] ?? '',
        },
        webhookSecret: secret,
      }) as any
    return { ...world, posts, verified }
  }

  test('keeps the secret an endpoint already checks with, and the Resend SDK verifies what it gets', async () => {
    const { send, posts, verified } = hooked()
    const made = await send(DEMO, 'POST', API_PATHS.DASHBOARD_WEBHOOKS, {
      url: 'https://hooks.example.com/resend',
      events: ['email.scheduled'],
      format: 'resend',
      secret: FAKE_RESEND_HOOK_SECRET,
    })
    expect(made.status).toBe(200)
    expect(made.body).toMatchObject({ format: 'resend', secret: FAKE_RESEND_HOOK_SECRET, status: 'enabled' })
    const sent = await send(
      DEMO,
      'POST',
      API_PATHS.DASHBOARD_RESEND_EMAILS,
      letter({ scheduled_at: 'in 1 hour', tags: [{ name: 'category', value: 'receipt' }] }),
    )
    expect(posts).toHaveLength(1)
    const [post] = posts
    expect(post!.url).toBe('https://hooks.example.com/resend')
    expect(Object.keys(post!.headers).some((name) => name.endsWith('-signature') && name !== 'svix-signature')).toBe(false)
    expect(post!.headers['svix-signature']!.startsWith('v1,')).toBe(true)
    const event = verified(post!, FAKE_RESEND_HOOK_SECRET)
    expect(event.type).toBe('email.scheduled')
    expect(Number.isNaN(Date.parse(event.created_at))).toBe(false)
    expect(event.data).toMatchObject({
      email_id: sent.body.id,
      from: FROM,
      to: ['ada@example.com'],
      subject: 'Your receipt',
      tags: { category: 'receipt' },
    })
    expect(Number.isNaN(Date.parse(event.data.created_at))).toBe(false)
    expect(() => verified({ ...post!, body: post!.body.replace('receipt', 'invoice') }, FAKE_RESEND_HOOK_SECRET)).toThrow()
    expect(() => verified(post!, 'whsec_YSB0aGlyZCBzYW1wbGX//nNlY3JldCB0aGF0IGlzIHdyb25n++8h')).toThrow()
  })

  test('names events and their details the way Resend does', async () => {
    const { send, store, ports, posts, verified } = hooked()
    const made = await send(DEMO, 'POST', API_PATHS.DASHBOARD_WEBHOOKS, {
      url: 'https://hooks.example.com/resend',
      format: 'resend',
    })
    expect(made.body.secret.startsWith('whsec_')).toBe(true)
    const hook = (await store.get('webhooks', 'ws_demo', made.body.id))!
    const about = {
      emailId: 'em_1',
      from: FROM,
      to: ['ada@example.com'],
      subject: 'Hello',
      tags: {},
      createdAt: '2026-11-28T08:00:00.000Z',
      templateId: 'tmpl_1',
      broadcastId: null,
    }
    await deliverTo(store, ports, hook, 'email.delayed', 'evt_1', { ...about, detail: '451 try later' })
    await deliverTo(store, ports, hook, 'email.bounced', 'evt_2', { ...about, detail: '550 no such user' })
    await deliverTo(store, ports, hook, 'email.clicked', 'evt_3', { ...about, detail: 'https://example.com/pricing' })
    await deliverTo(store, ports, hook, 'email.failed', 'evt_4', { ...about, detail: 'The domain is not verified.' })
    await deliverTo(store, ports, hook, 'email.received', 'evt_5', {
      id: 'in_1',
      from: 'ada@example.com',
      to: ['support@mail.example.com'],
      subject: 'Help',
    })
    const events = posts.map((post) => verified(post, made.body.secret))
    expect(events.map((event) => event.type)).toEqual([
      'email.delivery_delayed',
      'email.bounced',
      'email.clicked',
      'email.failed',
      'email.received',
    ])
    expect(events[0].data).toMatchObject({
      email_id: 'em_1',
      created_at: '2026-11-28T08:00:00.000Z',
      template_id: 'tmpl_1',
    })
    expect('broadcast_id' in events[0].data).toBe(false)
    expect(events[1].data.bounce).toEqual({ message: '550 no such user', type: '', subType: '' })
    expect(events[2].data.click.link).toBe('https://example.com/pricing')
    expect(events[3].data.failed).toEqual({ reason: 'The domain is not verified.' })
    expect(events[4].data).toMatchObject({
      email_id: 'in_1',
      from: 'ada@example.com',
      to: ['support@mail.example.com'],
      received_for: ['support@mail.example.com'],
      subject: 'Help',
    })
    expect(new Set(posts.map((post) => post.headers['svix-id'])).size).toBe(5)
  })

  test('leaves the native format as it was, and takes a secret of your own only in the Resend format', async () => {
    const { send, posts } = hooked()
    const native = await send(DEMO, 'POST', API_PATHS.DASHBOARD_WEBHOOKS, {
      url: 'https://hooks.example.com/ours',
      events: ['email.scheduled'],
    })
    expect(native.body.format).toBe('native')
    await send(DEMO, 'POST', API_PATHS.DASHBOARD_RESEND_EMAILS, letter({ scheduled_at: 'in 1 hour' }))
    const [post] = posts
    expect(Object.keys(post!.headers).some((name) => name.startsWith('svix-'))).toBe(false)
    expect(JSON.parse(post!.body)).toMatchObject({ type: 'email.scheduled', data: { subject: 'Your receipt' } })
    expect(JSON.parse(post!.body).createdAt).toBeDefined()
    const refused = await send(DEMO, 'POST', API_PATHS.DASHBOARD_WEBHOOKS, {
      url: 'https://hooks.example.com/other',
      secret: FAKE_RESEND_HOOK_SECRET,
    })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('secret')
    const odd = await send(DEMO, 'POST', API_PATHS.DASHBOARD_WEBHOOKS, {
      url: 'https://hooks.example.com/other',
      format: 'resend',
      secret: 'not a secret',
    })
    expect(odd.status).toBe(422)
    const switched = await send(DEMO, 'PATCH', fillPath(API_PATHS.DASHBOARD_WEBHOOK, { id: native.body.id }), {
      format: 'resend',
    })
    expect(switched.body.format).toBe('resend')
    const listed = await send(DEMO, 'GET', API_PATHS.DASHBOARD_WEBHOOKS)
    expect(listed.body.data.every((hook: any) => hook.format === 'native' || hook.format === 'resend')).toBe(true)
    expect(JSON.stringify(listed.body)).not.toContain('whsec_')
  })
})

describe('the official Resend SDK, pointed at this API', () => {
  const sdkWith = async (run: (resend: Resend, other: Resend) => Promise<void>) => {
    const source = fakeResend()
    const { app, send } = appWith({ read: source.read })
    const enrolled = await send(DEMO, 'POST', API_PATHS.DASHBOARD_API_KEY_ENROLL, {
      name: 'Billing service',
      token: FAKE_RESEND_FULL_KEY,
    })
    expect(enrolled.status).toBe(200)
    const real = globalThis.fetch
    globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
      Promise.resolve(app.fetch(new Request(input, init), CLOSED))) as typeof fetch
    const baseUrl = `${ORIGIN}${API_PATHS.DASHBOARD_RESEND}`
    try {
      await run(
        new Resend(FAKE_RESEND_FULL_KEY, { baseUrl }),
        new Resend('re_0000000000000000000000000000', { baseUrl }),
      )
    } finally {
      globalThis.fetch = real
    }
  }

  test('sends, reads, lists, reschedules and cancels with the key and the code a Resend user already has', async () => {
    await sdkWith(async (resend, stranger) => {
      const sent = await resend.emails.send(
        {
          from: FROM,
          to: ['ada@example.com'],
          subject: 'Your receipt',
          html: '<p>Thanks</p>',
          replyTo: 'help@mail.example.com',
          tags: [{ name: 'category', value: 'receipt' }],
          attachments: [{ filename: 'receipt.txt', content: Buffer.from('hello') }],
        },
        { idempotencyKey: 'receipt/1042' },
      )
      expect(sent.error).toBeNull()
      const id = sent.data!.id
      const again = await resend.emails.send(
        {
          from: FROM,
          to: ['ada@example.com'],
          subject: 'Your receipt',
          html: '<p>Thanks</p>',
          replyTo: 'help@mail.example.com',
          tags: [{ name: 'category', value: 'receipt' }],
          attachments: [{ filename: 'receipt.txt', content: Buffer.from('hello') }],
        },
        { idempotencyKey: 'receipt/1042' },
      )
      expect(again.data!.id).toBe(id)

      const read = await resend.emails.get(id)
      expect(read.error).toBeNull()
      expect(read.data).toMatchObject({
        object: 'email',
        id,
        to: ['ada@example.com'],
        from: FROM,
        subject: 'Your receipt',
        html: '<p>Thanks</p>',
        reply_to: ['help@mail.example.com'],
        last_event: 'queued',
        tags: [{ name: 'category', value: 'receipt' }],
      })

      const listed = await resend.emails.list({ limit: 1 })
      expect(listed.error).toBeNull()
      expect(listed.data!.object).toBe('list')
      expect(listed.data!.data[0]!.id).toBe(id)
      expect(listed.data!.has_more).toBe(true)
      const next = await resend.emails.list({ limit: 1, after: id })
      expect(next.data!.data).toHaveLength(1)
      expect(next.data!.data[0]!.id).not.toBe(id)

      const later = await resend.emails.send({
        from: FROM,
        to: 'grace@example.com',
        subject: 'Tomorrow',
        text: 'See you',
        scheduledAt: 'in 1 hour',
      })
      expect(later.error).toBeNull()
      const at = new Date(Date.now() + 86_400_000).toISOString()
      const moved = await resend.emails.update({ id: later.data!.id, scheduledAt: at })
      expect(moved.data).toEqual({ object: 'email', id: later.data!.id })
      expect((await resend.emails.get(later.data!.id)).data!.scheduled_at).toBe(at)
      const canceled = await resend.emails.cancel(later.data!.id)
      expect(canceled.data).toEqual({ object: 'email', id: later.data!.id })
      expect((await resend.emails.get(later.data!.id)).data!.last_event).toBe('canceled')

      const refused = await resend.emails.send({
        from: 'news@news.example.com',
        to: 'ada@example.com',
        subject: 'Hello',
        text: 'Hi',
      })
      expect(refused.data).toBeNull()
      expect(refused.error).toMatchObject({ statusCode: 422, name: 'validation_error' })
      const missing = await resend.emails.get('em_nope')
      expect(missing.error).toMatchObject({ statusCode: 404, name: 'not_found' })
      const unknown = await stranger.emails.send({ from: FROM, to: 'ada@example.com', subject: 'Hi', text: 'Hi' })
      expect(unknown.error).toMatchObject({ statusCode: 403, name: 'invalid_api_key' })
    })
  })

  test('sends a batch, strict and permissive', async () => {
    await sdkWith(async (resend) => {
      const good = { from: FROM, to: 'a@example.com', subject: 'One', text: 'One' }
      const bad = { from: FROM, to: 'not an address', subject: 'Two', text: 'Two' }
      const batch = await resend.batch.send([good, { ...good, to: 'b@example.com' }])
      expect(batch.error).toBeNull()
      expect(batch.data!.data).toHaveLength(2)
      expect((await resend.emails.get(batch.data!.data[1]!.id)).data!.to).toEqual(['b@example.com'])
      const strict = await resend.batch.send([good, bad])
      expect(strict.error).toMatchObject({ statusCode: 422, name: 'validation_error' })
      const permissive = await resend.batch.send([good, bad], { batchValidation: 'permissive' })
      expect(permissive.error).toBeNull()
      expect(permissive.data!.data).toHaveLength(1)
      expect(permissive.data!.errors).toEqual([
        { index: 1, message: expect.stringContaining('to') },
      ])
    })
  })

  test('manages domains and API keys', async () => {
    await sdkWith(async (resend) => {
      const made = await resend.domains.create({ name: 'sdk.example.dev', region: 'eu-west-1', clickTracking: true })
      expect(made.error).toBeNull()
      expect(made.data).toMatchObject({
        name: 'sdk.example.dev',
        region: 'eu-west-1',
        status: 'pending',
        open_tracking: true,
        click_tracking: true,
        records: [],
      })
      const id = made.data!.id
      const listed = await resend.domains.list()
      expect(listed.data!.data.find((domain) => domain.id === id)).toMatchObject({ name: 'sdk.example.dev', region: 'eu-west-1' })
      const seeded = listed.data!.data.find((domain) => domain.name === 'mail.example.com')!
      const read = await resend.domains.get(seeded.id)
      expect(read.data).toMatchObject({ object: 'domain', name: 'mail.example.com', status: 'verified' })
      expect(read.data!.records.length).toBeGreaterThan(0)
      expect(read.data!.records.every((record) => ['SPF', 'DKIM'].includes(record.record))).toBe(true)
      const updated = await resend.domains.update({ id, openTracking: false })
      expect(updated.data).toEqual({ object: 'domain', id })
      expect((await resend.domains.get(id)).data).toMatchObject({ open_tracking: false, click_tracking: true })
      expect((await resend.domains.verify(seeded.id)).data).toEqual({ object: 'domain', id: seeded.id })
      expect((await resend.domains.verify(id)).error).toMatchObject({ statusCode: 409, name: 'validation_error' })
      expect((await resend.domains.remove(id)).data).toMatchObject({ object: 'domain', id, deleted: true })
      expect((await resend.domains.get(id)).error).toMatchObject({ statusCode: 404, name: 'not_found' })
      const strict = await resend.domains.create({ name: 'tls.example.dev', tls: 'enforced' })
      expect(strict.error).toMatchObject({ statusCode: 422, name: 'invalid_parameter' })
      expect(strict.error!.message).toContain('tls')

      const key = await resend.apiKeys.create({ name: 'CI', permission: 'sending_access' })
      expect(key.error).toBeNull()
      expect(key.data!.token.startsWith('os_')).toBe(true)
      const sender = new Resend(key.data!.token, { baseUrl: `${ORIGIN}${API_PATHS.DASHBOARD_RESEND}` })
      expect((await sender.domains.list()).error).toMatchObject({ name: 'restricted_api_key' })
      const keys = await resend.apiKeys.list()
      expect(keys.data!.data.find((entry) => entry.id === key.data!.id)).toMatchObject({ name: 'CI' })
      expect(JSON.stringify(keys.data)).not.toContain(key.data!.token)
      expect((await resend.apiKeys.remove(key.data!.id)).error).toBeNull()
      expect((await sender.emails.send({ from: FROM, to: 'ada@example.com', subject: 'Hi', text: 'Hi' })).error).toMatchObject({
        name: 'invalid_api_key',
      })
    })
  })

  test('manages templates, and sends from one', async () => {
    await sdkWith(async (resend) => {
      const made = await resend.templates.create({
        name: 'SDK welcome',
        alias: 'sdk-welcome',
        from: FROM,
        subject: 'Welcome, {{{NAME}}}',
        html: '<p>Hi {{{NAME}}}, your plan is {{{PLAN}}}.</p>',
        variables: [
          { key: 'NAME', type: 'string', fallbackValue: 'there' },
          { key: 'PLAN', type: 'string' },
        ],
      })
      expect(made.error).toBeNull()
      expect(made.data).toMatchObject({ object: 'template' })
      const id = made.data!.id
      const draft = await resend.templates.get(id)
      expect(draft.data).toMatchObject({
        object: 'template',
        id,
        name: 'SDK welcome',
        alias: 'sdk-welcome',
        status: 'draft',
        from: FROM,
        subject: 'Welcome, {{{NAME}}}',
        html: '<p>Hi {{{NAME}}}, your plan is {{{PLAN}}}.</p>',
        reply_to: null,
        has_unpublished_versions: true,
      })
      expect(draft.data!.variables!.map((variable) => [variable.key, variable.fallback_value])).toEqual([
        ['NAME', 'there'],
        ['PLAN', null],
      ])
      expect((await resend.templates.publish(id)).data).toMatchObject({ object: 'template', id })
      const byAlias = await resend.templates.get('sdk-welcome')
      expect(byAlias.data).toMatchObject({ id, status: 'published', has_unpublished_versions: false })
      const sent = await resend.emails.send({
        to: 'ada@example.com',
        template: { id: 'sdk-welcome', variables: { PLAN: 'Pro' } },
      })
      expect(sent.error).toBeNull()
      expect((await resend.emails.get(sent.data!.id)).data).toMatchObject({
        from: FROM,
        subject: 'Welcome, there',
        html: '<p>Hi there, your plan is Pro.</p>',
      })
      expect((await resend.templates.update(id, { subject: 'Hello, {{{NAME}}}' })).data).toMatchObject({ id })
      expect((await resend.templates.get(id)).data).toMatchObject({ subject: 'Hello, {{{NAME}}}', has_unpublished_versions: true })
      const copy = await resend.templates.duplicate(id)
      expect(copy.data!.id).not.toBe(id)
      const listed = await resend.templates.list({ limit: 100 })
      expect(listed.data!.data.map((template) => template.id)).toEqual(expect.arrayContaining([id, copy.data!.id]))
      expect((await resend.templates.remove(copy.data!.id)).data).toMatchObject({ object: 'template', id: copy.data!.id, deleted: true })
      expect((await resend.templates.get(copy.data!.id)).error).toMatchObject({ name: 'not_found' })
    })
  })

  test('manages segments, contacts and broadcasts', async () => {
    await sdkWith(async (resend) => {
      const segment = await resend.segments.create({ name: 'SDK segment' })
      expect(segment.data).toMatchObject({ object: 'segment', name: 'SDK segment' })
      const segmentId = segment.data!.id
      expect((await resend.segments.get(segmentId)).data).toMatchObject({ object: 'segment', id: segmentId, name: 'SDK segment' })
      expect((await resend.segments.list({ limit: 100 })).data!.data.some((entry) => entry.id === segmentId)).toBe(true)
      expect((await resend.audiences.get(segmentId)).data).toMatchObject({ id: segmentId })

      const first = await resend.contacts.create({ email: 'sdk@example.com', firstName: 'Sam', segments: [{ id: segmentId }] })
      expect(first.data).toMatchObject({ object: 'contact' })
      const legacy = await resend.contacts.create({ email: 'legacy@example.com', audienceId: segmentId })
      expect(legacy.error).toBeNull()
      const nowhere = await resend.contacts.create({ email: 'Nowhere@example.com', properties: { plan: 'pro', seats: 3 } })
      expect(nowhere.error).toBeNull()
      const twice = await resend.contacts.create({ email: 'sdk@example.com' })
      expect(twice.error).toMatchObject({ name: 'validation_error' })
      expect(twice.error!.message).toContain('already')
      const members = await resend.contacts.list({ segmentId })
      expect(members.data!.object).toBe('list')
      expect(members.data!.data.map((contact) => [contact.email, contact.first_name, contact.unsubscribed]).sort()).toEqual([
        ['legacy@example.com', null, false],
        ['sdk@example.com', 'Sam', false],
      ])
      const everyone = await resend.contacts.list({ limit: 100 })
      expect(everyone.data!.data.map((contact) => contact.email).sort()).toEqual(
        expect.arrayContaining(['legacy@example.com', 'nowhere@example.com', 'sdk@example.com']),
      )
      const one = await resend.contacts.get({ email: 'nowhere@example.com' })
      expect(one.data).toMatchObject({
        object: 'contact',
        id: nowhere.data!.id,
        email: 'nowhere@example.com',
        first_name: null,
        unsubscribed: false,
        properties: { plan: { type: 'string', value: 'pro' }, seats: { type: 'number', value: 3 } },
      })
      expect((await resend.contacts.get(nowhere.data!.id)).data!.email).toBe('nowhere@example.com')
      expect((await resend.contacts.get('nobody@example.com')).error).toMatchObject({ statusCode: 404, name: 'not_found' })

      const second = await resend.segments.create({ name: 'Second segment' })
      const secondId = second.data!.id
      const added = await resend.contacts.segments.add({ email: 'sdk@example.com', segmentId: secondId })
      expect(added.data).toEqual({ id: secondId })
      const theirs = await resend.contacts.segments.list({ contactId: first.data!.id })
      expect(theirs.data!.data.map((entry) => entry.name)).toEqual(['SDK segment', 'Second segment'])
      expect((await resend.segments.update(secondId, { name: 'Renamed segment' })).data).toMatchObject({ id: secondId })
      expect((await resend.segments.get(secondId)).data!.name).toBe('Renamed segment')
      const taken = await resend.contacts.segments.remove({ contactId: first.data!.id, segmentId: secondId })
      expect(taken.data).toMatchObject({ id: secondId, deleted: true })
      expect((await resend.contacts.segments.list({ email: 'sdk@example.com' })).data!.data.map((entry) => entry.id)).toEqual([segmentId])

      const left = await resend.contacts.update({ email: 'sdk@example.com', unsubscribed: true, firstName: null, properties: { plan: 'free' } })
      expect(left.data).toEqual({ object: 'contact', id: first.data!.id })
      expect((await resend.contacts.get({ id: first.data!.id })).data).toMatchObject({
        unsubscribed: true,
        first_name: null,
        properties: { plan: { type: 'string', value: 'free' } },
      })
      expect((await resend.contacts.list({ segmentId })).data!.data.find((contact) => contact.id === first.data!.id)!.unsubscribed).toBe(true)
      const renamed = await resend.contacts.update({ email: 'legacy@example.com', audienceId: segmentId, lastName: 'Legacy' })
      expect(renamed.data).toEqual({ object: 'contact', id: legacy.data!.id })
      expect((await resend.contacts.get({ email: 'legacy@example.com', audienceId: segmentId })).data!.last_name).toBe('Legacy')
      const gone = await resend.contacts.remove({ email: 'legacy@example.com', audienceId: segmentId })
      expect(gone.data).toEqual({ object: 'contact', contact: legacy.data!.id, deleted: true })
      expect((await resend.contacts.remove('nowhere@example.com')).data).toMatchObject({ object: 'contact', deleted: true })
      expect((await resend.contacts.list({ segmentId })).data!.data).toHaveLength(1)
      expect((await resend.segments.remove(secondId)).data).toMatchObject({ deleted: true })

      const broadcast = await resend.broadcasts.create({
        name: 'SDK broadcast',
        segmentId,
        from: FROM,
        subject: 'News for {{{FIRST_NAME|you}}}',
        html: '<p>Hi {{{FIRST_NAME|there}}}</p><a href="{{{RESEND_UNSUBSCRIBE_URL}}}">Unsubscribe</a>',
      })
      expect(broadcast.error).toBeNull()
      const broadcastId = broadcast.data!.id
      expect((await resend.broadcasts.get(broadcastId)).data).toMatchObject({
        object: 'broadcast',
        id: broadcastId,
        name: 'SDK broadcast',
        segment_id: segmentId,
        audience_id: segmentId,
        status: 'draft',
        from: FROM,
        subject: 'News for {{{FIRST_NAME}}}',
        html: '<p>Hi {{{FIRST_NAME}}}</p><a href="{{{RESEND_UNSUBSCRIBE_URL}}}">Unsubscribe</a>',
      })
      expect((await resend.broadcasts.update(broadcastId, { subject: 'Changed' })).data).toEqual({ id: broadcastId })
      expect((await resend.broadcasts.list({ limit: 100 })).data!.data.some((entry) => entry.id === broadcastId)).toBe(true)
      const copy = await resend.broadcasts.duplicate(broadcastId)
      expect(copy.data!.id).not.toBe(broadcastId)
      expect((await resend.broadcasts.remove(copy.data!.id)).data).toMatchObject({ object: 'broadcast', deleted: true })
      const sent = await resend.broadcasts.send(broadcastId, { scheduledAt: 'in 1 hour' })
      expect(sent.data).toEqual({ id: broadcastId })
      const queued = await resend.broadcasts.get(broadcastId)
      expect(queued.data!.status).toBe('queued')
      expect(Number.isNaN(Date.parse(queued.data!.scheduled_at!))).toBe(false)
      const eager = await resend.broadcasts.create({ segmentId, from: FROM, subject: 'Now', html: '<p>Now</p>', send: true })
      expect(eager.error).toMatchObject({ statusCode: 422, name: 'invalid_parameter' })
      expect((await resend.segments.remove(segmentId)).data).toMatchObject({ object: 'segment', id: segmentId, deleted: true })
    })
  })

  test('manages topics and contact properties, and sends a broadcast on a topic', async () => {
    await sdkWith(async (resend) => {
      const property = await resend.contactProperties.create({ key: 'plan', type: 'string', fallbackValue: 'free' })
      expect(property.error).toBeNull()
      expect(property.data).toMatchObject({ object: 'contact_property' })
      const propertyId = property.data!.id
      const seats = await resend.contactProperties.create({ key: 'seats', type: 'number' })
      expect(seats.error).toBeNull()
      const listed = await resend.contactProperties.list()
      expect(listed.data!.object).toBe('list')
      expect(listed.data!.data.find((entry) => entry.key === 'plan')).toMatchObject({ id: propertyId, type: 'string', fallbackValue: 'free' })
      expect((await resend.contactProperties.get(propertyId)).data).toMatchObject({ object: 'contact_property', key: 'plan', fallbackValue: 'free' })
      expect((await resend.contactProperties.update({ id: propertyId, fallbackValue: 'trial' })).data).toMatchObject({ object: 'contact_property', id: propertyId })
      expect((await resend.contactProperties.get(propertyId)).data!.fallbackValue).toBe('trial')
      const mistyped = await resend.contacts.create({ email: 'typed@example.com', properties: { seats: 'three' } })
      expect(mistyped.error).toMatchObject({ statusCode: 422, name: 'validation_error' })
      expect(mistyped.error!.message).toContain('seats')

      const topic = await resend.topics.create({ name: 'Product news', defaultSubscription: 'opt_in', description: 'What we shipped.' })
      expect(topic.error).toBeNull()
      const topicId = topic.data!.id
      expect((await resend.topics.list()).data!.data.find((entry) => entry.id === topicId)).toMatchObject({
        name: 'Product news',
        default_subscription: 'opt_in',
        description: 'What we shipped.',
      })
      expect((await resend.topics.update({ id: topicId, name: 'Release notes' })).data).toMatchObject({ id: topicId })
      expect((await resend.topics.get(topicId)).data).toMatchObject({ id: topicId, name: 'Release notes', default_subscription: 'opt_in' })

      const contact = await resend.contacts.create({
        email: 'topics@example.com',
        properties: { plan: 'pro', seats: 3 },
        topics: [{ id: topicId, subscription: 'opt_out' }],
      })
      expect(contact.error).toBeNull()
      const theirs = await resend.contacts.topics.list({ email: 'topics@example.com' })
      expect(theirs.data!.data).toEqual([{ id: topicId, name: 'Release notes', description: 'What we shipped.', subscription: 'opt_out' }])
      const onTopic = { from: FROM, to: 'topics@example.com', subject: 'On a topic', html: '<p>Hi</p>', topicId }
      const unsent = await resend.emails.send(onTopic)
      expect(unsent.error).toBeNull()
      expect((await resend.emails.get(unsent.data!.id)).data).toMatchObject({ topic_id: topicId, last_event: 'failed' })
      const loose = await resend.batch.send([onTopic, { ...onTopic, to: 'elsewhere@example.com' }], { batchValidation: 'permissive' })
      expect(loose.error).toBeNull()
      expect(loose.data!.data).toHaveLength(1)
      expect(loose.data!.errors).toEqual([{ index: 0, message: expect.stringContaining('Release notes') }])
      const chosen = await resend.contacts.topics.update({ id: contact.data!.id, topics: [{ id: topicId, subscription: 'opt_in' }] })
      expect(chosen.data).toEqual({ id: contact.data!.id })
      expect((await resend.contacts.topics.list({ id: contact.data!.id })).data!.data[0]!.subscription).toBe('opt_in')
      const single = await resend.emails.send(onTopic)
      expect(single.error).toBeNull()
      expect((await resend.emails.get(single.data!.id)).data).toMatchObject({ topic_id: topicId, last_event: 'queued' })
      const pair = await resend.batch.send([onTopic, { ...onTopic, to: 'elsewhere@example.com' }])
      expect(pair.error).toBeNull()
      expect(pair.data!.data).toHaveLength(2)
      const unknown = await resend.contacts.topics.update({ email: 'topics@example.com', topics: [{ id: 'top_nope', subscription: 'opt_in' }] })
      expect(unknown.error).toMatchObject({ statusCode: 422 })

      const segment = await resend.segments.create({ name: 'Topic readers' })
      const broadcast = await resend.broadcasts.create({ segmentId: segment.data!.id, topicId, from: FROM, subject: 'On a topic', html: '<p>Hi</p>' })
      expect(broadcast.error).toBeNull()
      expect((await resend.broadcasts.get(broadcast.data!.id)).data!.topic_id).toBe(topicId)
      const held = await resend.topics.remove(topicId)
      expect(held.error).toMatchObject({ name: 'validation_error' })
      expect((await resend.broadcasts.update(broadcast.data!.id, { topicId: null })).error).toBeNull()
      expect((await resend.broadcasts.get(broadcast.data!.id)).data!.topic_id).toBeNull()
      expect((await resend.topics.remove(topicId)).data).toMatchObject({ object: 'topic', id: topicId, deleted: true })
      expect((await resend.contactProperties.remove(propertyId)).data).toMatchObject({ object: 'contact_property', id: propertyId, deleted: true })
      expect((await resend.contactProperties.get(propertyId)).error).toMatchObject({ statusCode: 404, name: 'not_found' })
    })
  })

  test('manages webhooks, and reads suppressions and received mail', async () => {
    await sdkWith(async (resend) => {
      const hook = await resend.webhooks.create({
        endpoint: 'https://hooks.example.com/sdk',
        events: ['email.sent', 'email.delivery_delayed'],
      })
      expect(hook.error).toBeNull()
      expect(hook.data).toMatchObject({ object: 'webhook' })
      expect(hook.data!.signing_secret.startsWith('whsec_')).toBe(true)
      const hooks = await resend.webhooks.list()
      expect(hooks.data!.data.find((entry) => entry.id === hook.data!.id)).toMatchObject({
        endpoint: 'https://hooks.example.com/sdk',
        events: ['email.sent', 'email.delivery_delayed'],
        status: 'enabled',
      })
      expect(JSON.stringify(hooks.data)).not.toContain(hook.data!.signing_secret)
      expect((await resend.webhooks.update(hook.data!.id, { status: 'disabled' })).data).toEqual({ object: 'webhook', id: hook.data!.id })
      expect((await resend.webhooks.list()).data!.data.find((entry) => entry.id === hook.data!.id)!.status).toBe('disabled')
      expect((await resend.webhooks.remove(hook.data!.id)).data).toMatchObject({ object: 'webhook', deleted: true })
      const strange = await resend.webhooks.create({ endpoint: 'https://hooks.example.com/sdk', events: ['inbox.painted' as 'inbox.created'] })
      expect(strange.error).toMatchObject({ statusCode: 422, name: 'invalid_parameter' })
      expect(strange.error!.message).toContain('inbox.painted')
      expect((await resend.webhooks.get(hook.data!.id)).error).toMatchObject({ statusCode: 404, name: 'not_found' })

      const none = await resend.suppressions.list()
      expect(none.data).toMatchObject({ object: 'list', has_more: false, data: [] })
      const added = await resend.suppressions.add({ email: 'gone@example.com' })
      expect(added.error).toMatchObject({ statusCode: 503, name: 'application_error' })

      const received = await resend.emails.receiving.list()
      expect(received.error).toBeNull()
      expect(received.data!.object).toBe('list')
    })
  })

  test('answers a call this API has no method for with an error the SDK can read', async () => {
    await sdkWith(async (resend) => {
      const logs = await resend.logs.list()
      expect(logs.data).toBeNull()
      expect(logs.error).toMatchObject({ statusCode: 404, name: 'not_found' })
    })
  })
})

describe('the Resend dialect', () => {
  test('spells methods that are declared, and has no capability of its own', () => {
    const methods = new Set(dashboardMethods())
    const routes = dashboardResendDialect()
    expect(routes.length).toBeGreaterThan(0)
    for (const route of routes) {
      expect(methods.has(route.method)).toBe(true)
      expect(route.path.startsWith(`${API_PATHS.DASHBOARD_RESEND}/`)).toBe(true)
    }
    const spelled = routes.map((route) => `${route.verb} ${route.path}`)
    expect(new Set(spelled).size).toBe(spelled.length)
  })
})
