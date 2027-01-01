import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { cloudflareEmailPortsOf } from '#api/lib/dashboard/cloudflare-email-ports'
import { handOverHeldEmails } from '#api/lib/dashboard/email-holds'
import { nextMonthOf } from '#api/lib/dashboard/plan-usage'
import { addressesOf, cloudflareWorld, ENV, HOUR, letter, MINUTE, STORES, SUB, WORKSPACE } from '#api-test/cloudflare-world'

type World = ReturnType<typeof cloudflareWorld>

const EMAILS = API_PATHS.DASHBOARD_EMAILS
const STOP = 'stop@example.com'
const LISTED = 'suppression list of the Cloudflare account'
const UNHEARD = { ...ENV, API_URL: 'http://localhost:3000' }
const LOST = { status: 0, code: 0, lost: true }

const rowOf = (world: World, id: string) => world.store.get('emails', WORKSPACE, id)
const usedOf = async ({ store }: World) =>
  (await store.get('workspaces', WORKSPACE, WORKSPACE))!.usage.transactional ?? 0
const totalOf = async ({ call }: World) => (await call('GET', EMAILS)).body.total as number
const typesOf = ({ outbox }: World) => outbox.map(({ body }) => body.type)

const readyWorld = async (kind: string, options: Parameters<typeof cloudflareWorld>[1] = {}) => {
  const world = cloudflareWorld(kind, options)
  await world.domainAdded()
  await world.call('POST', API_PATHS.DASHBOARD_WEBHOOKS, {
    url: 'https://hooks.acme.test/in',
    events: ['email.sent', 'email.failed', 'suppression.added', 'suppression.removed'],
  })
  return world
}

const listedWorld = async (kind: string, options: Parameters<typeof cloudflareWorld>[1] = {}) => {
  const world = await readyWorld(kind, options)
  await world.call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: STOP })
  world.outbox.length = 0
  return world
}

describe.each(Object.keys(STORES))('an email whose people Cloudflare does not write to, on the %s store', (kind) => {
  test('goes to the others when one of them is on the list', async () => {
    const world = await listedWorld(kind)
    const partly = await world.call('POST', EMAILS, { ...letter, cc: STOP })
    expect(partly.status).toBe(200)
    expect(partly.body.status).toBe('queued')
    expect(world.api.state.sends).toHaveLength(1)
  })

  test('is kept as failed with the reason, tells the webhooks and counts for nothing', async () => {
    for (const quietDrops of [false, true]) {
      const world = await listedWorld(kind)
      world.api.state.quietDrops = quietDrops
      const [used, total] = [await usedOf(world), await totalOf(world)]
      const headers = { 'Idempotency-Key': 'order-1' }
      const kept = await world.call('POST', EMAILS, { ...letter, to: STOP }, headers)
      expect(kept.status).toBe(200)
      expect(kept.body.status).toBe('failed')
      const { events, status, providerId } = (await rowOf(world, kept.body.id))!
      expect({ status, providerId }).toEqual({ status: 'failed', providerId: null })
      expect(events.at(-1)).toMatchObject({ type: 'failed', detail: expect.stringContaining(LISTED) })
      expect(world.outbox.map(({ body }) => [body.type, body.data.emailId])).toEqual([['email.failed', kept.body.id]])
      expect(world.outbox[0]!.body.data.detail).toContain(LISTED)
      expect(await usedOf(world)).toBe(used)
      expect(await totalOf(world)).toBe(total + 1)
      const again = await world.call('POST', EMAILS, { ...letter, to: STOP }, headers)
      expect(again.body).toEqual(kept.body)
      expect(world.outbox).toHaveLength(1)
      expect(await totalOf(world)).toBe(total + 1)
    }
  })

  test('is kept as failed as a whole where Cloudflare stops an email for one of them', async () => {
    const world = await listedWorld(kind)
    world.api.state.senders[0]!.drops = false
    const strict = await world.call('POST', EMAILS, { ...letter, cc: STOP })
    expect(strict.body.status).toBe('failed')
    expect((await rowOf(world, strict.body.id))!.events.at(-1)!.detail).toContain(LISTED)
    expect(world.api.state.sends).toHaveLength(0)
  })

  test('is one item of a batch that failed, and holds up none of the others', async () => {
    const world = await listedWorld(kind)
    const used = await usedOf(world)
    const emails = [letter, { ...letter, to: STOP }, { ...letter, to: 'grace@example.com' }]
    const headers = { 'Idempotency-Key': 'batch-1' }
    const { body } = await world.call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails }, headers)
    expect(body).toMatchObject({ sent: 2, failed: 1 })
    expect(body.data.map((item: any) => [item.status, item.error?.code ?? null])).toEqual([
      ['queued', null],
      ['failed', 'send_refused'],
      ['queued', null],
    ])
    expect(body.data[1].error.message).toContain(LISTED)
    expect((await rowOf(world, body.data[1].id))!.status).toBe('failed')
    expect(world.outbox.map((told) => [told.body.type, told.body.data.emailId])).toEqual([['email.failed', body.data[1].id]])
    expect(await usedOf(world)).toBe(used + 2)
    const again = await world.call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails }, headers)
    expect(again.body).toEqual(body)
    expect(world.api.state.sends).toHaveLength(2)
  })

  test('ends as failed at its time when it was scheduled', async () => {
    const now = Date.now()
    const clock = { now: Math.min(now, nextMonthOf(now) - 2 * HOUR) }
    const world = await listedWorld(kind, { clock })
    const { call, ports, store } = world
    const used = await usedOf(world)
    const made = await call('POST', EMAILS, { ...letter, to: STOP, scheduledAt: new Date(clock.now + HOUR).toISOString() })
    expect(made.body.status).toBe('scheduled')
    clock.now += HOUR + 1
    await handOverHeldEmails(store, ports)
    const row = (await rowOf(world, made.body.id))!
    expect(row.status).toBe('failed')
    expect(row.events.at(-1)!.detail).toContain(LISTED)
    expect(typesOf(world)).toEqual(['email.failed'])
    expect(await usedOf(world)).toBe(used)
  })

  test('is passed over by an automation, which goes on with its next step', async () => {
    const world = await listedWorld(kind)
    const { api, call } = world
    const used = await usedOf(world)
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: STOP })
    const step = { kind: 'send_email', from: `shop@${SUB}`, html: '<p>Thanks</p>' }
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Receipt',
      trigger: { kind: 'event', event: 'order.paid' },
      settings: { respectUnsubscribes: false },
      steps: [
        { ...step, id: 'receipt', subject: 'Your receipt', next: 'team' },
        { ...step, id: 'team', subject: 'An order came in', to: 'team@acme.test' },
      ],
    })
    const at = { id: made.body.id as string }
    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, at))).body.status).toBe('active')
    const run = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_ENROLL, at), { email: STOP })
    expect(run.body.status).toBe('completed')
    const { steps } = (await call('GET', fillPath(API_PATHS.DASHBOARD_RUN, { automationId: at.id, id: run.body.id }))).body
    expect(steps.map(({ outcome }: any) => outcome)).toEqual(['skipped', 'sent'])
    expect(steps[0].detail).toContain(LISTED)
    expect((await rowOf(world, steps[0].emailId))!.status).toBe('failed')
    expect(typesOf(world)).toEqual(['email.failed'])
    expect(api.state.sends.map(({ body }) => addressesOf(body.to))).toEqual([['team@acme.test']])
    expect(await usedOf(world)).toBe(used + 1)
  })

  test('is refused at once while a person is writing it, and the draft stays', async () => {
    const world = cloudflareWorld(kind)
    const { arrive, call, receives } = world
    await receives()
    await call('POST', API_PATHS.DASHBOARD_INBOXES, { address: `support@${SUB}`, name: 'Support' })
    await arrive({ from: STOP })
    await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: STOP })
    const [thread] = (await call('GET', API_PATHS.DASHBOARD_THREADS)).body.data
    const [question] = (await call('GET', fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id: thread.id }))).body.data
    const reply = await call('POST', fillPath(API_PATHS.DASHBOARD_THREAD_REPLY, { id: thread.id }), { text: 'Hello' })
    expect(reply.status).toBe(422)
    expect(reply.body.error).toMatchObject({ code: 'send_refused', message: expect.stringContaining(LISTED) })
    const draft = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { email: question.id, text: 'Hello' })
    expect(draft.status).toBe(200)
    const at = { id: draft.body.id as string }
    const sent = await call('POST', fillPath(API_PATHS.DASHBOARD_DRAFT_SEND, at))
    expect(sent.status).toBe(422)
    expect(sent.body.error.message).toContain(LISTED)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_DRAFT, at))).body.text).toBe('Hello')
  })

  test('names those left out where nothing is reported later', async () => {
    const world = await listedWorld(kind, { env: UNHEARD })
    const partly = await world.call('POST', EMAILS, { ...letter, cc: STOP })
    expect(partly.body.status).toBe('sent')
    expect((await rowOf(world, partly.body.id))!.events.at(-1)).toMatchObject({
      type: 'sent',
      detail: `Left out, because they are on the ${LISTED}: ${STOP}.`,
    })
  })

  test('is told to the server when it is a letter of its own', async () => {
    const env = { ...ENV, MAIL_FROM: `Acme <no-reply@${SUB}>` }
    const { cloudflare, links, store } = await listedWorld(kind, { env })
    const mail = cloudflareEmailPortsOf(cloudflare!, env, store, links.downloadFile).mail!
    expect(await mail({ to: STOP, subject: 'Your code', text: '123456' })).toMatchObject({
      accepted: false,
      detail: expect.stringContaining(LISTED),
    })
  })
})

describe.each(Object.keys(STORES))('an address added to the list by hand on the %s store', (kind) => {
  test('is told once, and again when it is taken off', async () => {
    const world = await readyWorld(kind)
    const { call, clock, outbox } = world
    const added = await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: STOP })
    expect(outbox.map(({ body }) => [body.type, body.data.email, body.data.reason])).toEqual([['suppression.added', STOP, 'manual']])
    clock.now += 2 * MINUTE
    expect((await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: STOP })).body.id).toBe(added.body.id)
    expect(outbox).toHaveLength(1)
    await call('DELETE', `${fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id: added.body.id })}`)
    expect(typesOf(world)).toEqual(['suppression.added', 'suppression.removed'])
  })
})

describe.each(Object.keys(STORES))('an email Cloudflare never answered for, on the %s store', (kind) => {
  test('is an error that says so while Cloudflare is away, and goes out under its key once it is back', async () => {
    const world = await readyWorld(kind)
    const { api, call, clock } = world
    const [used, total] = [await usedOf(world), await totalOf(world)]
    const send = (subject = 'Hi') => call('POST', EMAILS, { ...letter, subject }, { 'Idempotency-Key': 'order-1' })
    api.state.silent = ['sending/limits']
    api.state.faults.push(LOST)
    const unsure = await send()
    expect(unsure.status).toBe(409)
    expect(unsure.body.error).toMatchObject({ code: 'send_unsure', message: expect.stringContaining('may send it twice') })
    expect(await totalOf(world)).toBe(total)
    expect(await usedOf(world)).toBe(used)
    expect(world.outbox).toHaveLength(0)
    expect((await send()).body.error.code).toBe('send_unsure')
    expect(api.state.sends).toHaveLength(1)
    api.state.silent = []
    clock.now += 11_000
    const again = await send()
    expect(again.status).toBe(200)
    expect((await send()).body).toEqual(again.body)
    expect(api.state.sends).toHaveLength(2)
    expect(await totalOf(world)).toBe(total + 1)
  })

  test('is an error where nothing is reported later, also when Cloudflare is there', async () => {
    const world = await readyWorld(kind, { env: UNHEARD })
    const { api, call } = world
    api.state.faults.push(LOST)
    expect((await call('POST', EMAILS, letter)).body.error.code).toBe('send_unsure')
    api.state.faults.push(LOST)
    const batch = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails: [letter, { ...letter, to: 'grace@example.com' }] })
    expect(batch.body.data.map((item: any) => item.error?.code ?? null).toSorted()).toEqual(['send_unsure', null].toSorted())
  })

  test('is taken as sent for a scheduled one nobody waits for, and its page says that it is not certain', async () => {
    const world = await readyWorld(kind, { env: UNHEARD })
    const { api, call, clock, ports, store } = world
    const made = await call('POST', EMAILS, { ...letter, scheduledAt: new Date(clock.now + HOUR).toISOString() })
    clock.now += HOUR + 1
    api.state.faults.push(LOST)
    await handOverHeldEmails(store, ports)
    const row = (await rowOf(world, made.body.id))!
    expect(row.status).toBe('sent')
    expect(row.events.at(-1)!.detail).toBe('The sending service did not answer, so it is not certain that it took this email.')
    clock.now += HOUR
    await handOverHeldEmails(store, ports)
    expect(api.state.sends).toHaveLength(1)
  })

  test('is taken as sent for a step of an automation, which sends it once', async () => {
    const world = await readyWorld(kind, { env: UNHEARD })
    const { api, call } = world
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'reader@example.com' })
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Receipt',
      trigger: { kind: 'event', event: 'order.paid' },
      settings: { respectUnsubscribes: false },
      steps: [{ id: 'receipt', kind: 'send_email', from: `shop@${SUB}`, subject: 'Your receipt', html: '<p>Thanks</p>' }],
    })
    const at = { id: made.body.id as string }
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, at))
    api.state.faults.push(LOST)
    const run = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_ENROLL, at), { email: 'reader@example.com' })
    expect(run.body.status).toBe('completed')
    expect(api.state.sends).toHaveLength(1)
    const { steps } = (await call('GET', fillPath(API_PATHS.DASHBOARD_RUN, { automationId: at.id, id: run.body.id }))).body
    expect((await rowOf(world, steps[0].emailId))!.events.at(-1)!.detail).toContain('not certain')
  })

  test('keeps the draft it came from, which goes out under the same id once Cloudflare is back', async () => {
    const world = cloudflareWorld(kind)
    const { api, arrive, call, clock, receives } = world
    await receives()
    await call('POST', API_PATHS.DASHBOARD_INBOXES, { address: `support@${SUB}`, name: 'Support' })
    await arrive({ from: 'grace@example.net' })
    const [thread] = (await call('GET', API_PATHS.DASHBOARD_THREADS)).body.data
    const [question] = (await call('GET', fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id: thread.id }))).body.data
    const draft = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { email: question.id, text: 'Hello' })
    const at = { id: draft.body.id as string }
    const send = () => call('POST', fillPath(API_PATHS.DASHBOARD_DRAFT_SEND, at))
    api.state.silent = ['sending/limits']
    api.state.faults.push(LOST)
    expect((await send()).body.error.code).toBe('send_unsure')
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_DRAFT, at))).body.text).toBe('Hello')
    expect((await send()).body.error.code).toBe('send_unsure')
    expect(api.state.sends).toHaveLength(1)
    api.state.silent = []
    clock.now += 11_000
    const sent = await send()
    expect(sent.status).toBe(200)
    expect(api.state.sends).toHaveLength(2)
    expect((await send()).status).toBe(409)
    expect(api.state.sends).toHaveLength(2)
    const own = (await call('GET', fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id: thread.id }))).body.data
    expect(own.map(({ direction }: any) => direction).toSorted()).toEqual(['inbound', 'outbound'])
  })

  test('is taken as sent for a letter of the server while Cloudflare is there', async () => {
    const env = { ...UNHEARD, MAIL_FROM: `Acme <no-reply@${SUB}>` }
    const { api, cloudflare, links, store } = await readyWorld(kind, { env })
    const mail = cloudflareEmailPortsOf(cloudflare!, env, store, links.downloadFile).mail!
    api.state.faults.push(LOST)
    expect(await mail({ to: 'ada@example.com', subject: 'Your code', text: '123456' })).toMatchObject({ accepted: true })
    api.state.silent = ['sending/limits']
    api.state.faults.push(LOST)
    expect(await mail({ to: 'ada@example.com', subject: 'Your code', text: '123456' })).toMatchObject({ accepted: false })
  })
})
