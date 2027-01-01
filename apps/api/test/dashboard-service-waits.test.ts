import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_BROADCAST_STANDING_LOOK_MS } from '#api/constants/dashboard-broadcasts'
import { DASHBOARD_SANDBOX_DOMAIN } from '#api/constants/dashboard-sandbox'
import { fillPath } from '#api/constants/paths'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { handOverHeldEmails } from '#api/lib/dashboard/email-holds'
import { platformPortsOf } from '#api/lib/dashboard/ports'
import { amazonWorld, HOUR, letter, MINUTE, STORES, SUB, WORKSPACE } from '#api-test/amazon-ses-world'
import { addressesOf, cloudflareWorld } from '#api-test/cloudflare-world'

type World = Awaited<ReturnType<typeof amazonReady>>

const EMAILS = API_PATHS.DASHBOARD_EMAILS
const PEOPLE = 230
const LOOK = DASHBOARD_BROADCAST_STANDING_LOOK_MS

const readersTo = (people: number): string[] =>
  Array.from({ length: people }, (_, person) => `reader${person}@example.com`)

const amazonReady = async (kind: string) => {
  const world = amazonWorld(kind)
  await world.ready()
  world.api.state.account.rate = 500
  world.clock.now += 2 * MINUTE
  return world
}

const cloudflareReady = async (kind: string) => {
  const world = cloudflareWorld(kind)
  await world.receives()
  return world
}

const audienceOf = async ({ call }: Pick<World, 'call'>, people: number) => {
  const audience = await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Product news' })
  for (let person = 0; person < people; person += 1) {
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: `reader${person}@example.com`, audienceIds: [audience.body.id] })
  }
  return audience.body.id as string
}

const broadcastOf = async ({ call }: Pick<World, 'call'>, audienceId: string, subject = 'News') => {
  const { body } = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: subject, subject, audienceId, from: `news@${SUB}`, html: '<p>Hi</p>' })
  const at = { id: body.id as string }
  return {
    send: () => call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, at)),
    read: async () => (await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, at))).body,
  }
}

const metricOf = async ({ store }: Pick<World, 'store'>) =>
  (await store.rows('metric_days', { workspaceId: WORKSPACE, limit: 1_000, offset: 0 }))
    .filter(({ id }) => id.endsWith(SUB))
    .map(({ sent, delivered }) => ({ sent, delivered }))

describe.each(Object.keys(STORES))('emails scheduled for the same moment on the %s store', (kind) => {
  test('all leave in one run of a server of its own, each once', async () => {
    for (const ready of [amazonReady, cloudflareReady]) {
      const { api, call, clock, ports, store } = await ready(kind)
      const scheduledAt = new Date(clock.now + HOUR).toISOString()
      for (let person = 0; person < PEOPLE; person += 1) {
        const made = await call('POST', EMAILS, { ...letter, to: `p${person}@example.com`, scheduledAt })
        expect(made.body.status).toBe('scheduled')
      }
      clock.now += HOUR
      expect(await handOverHeldEmails(store, ports)).toBe(PEOPLE)
      expect(api.state.sends).toHaveLength(PEOPLE)
      expect(await handOverHeldEmails(store, ports)).toBe(0)
      expect(api.state.sends).toHaveLength(PEOPLE)
    }
  })

  test('go on in the next run when the time of this one is over', async () => {
    const { api, call, clock, ports, store } = await cloudflareReady(kind)
    const scheduledAt = new Date(clock.now + HOUR).toISOString()
    for (let person = 0; person < 12; person += 1) {
      await call('POST', EMAILS, { ...letter, to: `p${person}@example.com`, scheduledAt })
    }
    clock.now += HOUR
    const slow = { ...ports, deliver: async (...given: Parameters<NonNullable<typeof ports.deliver>>) => {
      clock.now += 4_000
      return ports.deliver!(...given)
    } }
    const first = await handOverHeldEmails(store, slow)
    expect(first).toBeGreaterThan(0)
    expect(first).toBeLessThan(12)
    expect(first + (await handOverHeldEmails(store, slow))).toBe(12)
    expect(new Set(api.state.sends.flatMap(({ body }) => addressesOf(body.to))).size).toBe(12)
    expect(api.state.sends).toHaveLength(12)
  })

  test('count and join their thread also when the service told of one before it answered', async () => {
    const outcomes: unknown[] = []
    for (const lost of [false, true]) {
      const world = await amazonReady(kind)
      const { api, call, clock, drained, ports, store, told } = world
      await call('POST', API_PATHS.DASHBOARD_INBOXES, { address: `support@${SUB}`, name: 'Support' })
      const made = await call('POST', EMAILS, { ...letter, from: `support@${SUB}`, scheduledAt: new Date(clock.now + HOUR).toISOString() })
      clock.now += HOUR + 1
      if (lost) api.fail('SendEmail', { lost: true, kept: true })
      await handOverHeldEmails(store, ports)
      await drained()
      clock.now += 2 * MINUTE
      await handOverHeldEmails(store, ports)
      await told(made.body.id, 'Delivery')
      const { status, threadId } = (await call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: made.body.id }))).body
      const inThread = await call('GET', fillPath(API_PATHS.DASHBOARD_THREAD_EMAILS, { id: threadId }))
      expect(inThread.body.data.map(({ id }: any) => id)).toEqual([made.body.id])
      outcomes.push({ status, sends: api.state.sends.length, metric: await metricOf(world) })
    }
    expect(outcomes[0]).toEqual({ status: 'delivered', sends: 1, metric: [{ sent: 1, delivered: 1 }] })
    expect(outcomes[1]).toEqual(outcomes[0])
  })
})

describe.each(Object.keys(STORES))('a broadcast through a service with limits on the %s store', (kind) => {
  test('goes out as fast as the service takes it, not a few at a time', async () => {
    const world = await amazonReady(kind)
    const { api, clock, ports, store } = world
    const news = await broadcastOf(world, await audienceOf(world, PEOPLE + 90))
    await news.send()
    clock.now += MINUTE
    await advanceDueBroadcasts(store, ports)
    expect(api.state.sends).toHaveLength(PEOPLE + 90)
    expect((await news.read()).status).toBe('sent')
  }, 60_000)

  test('says that it waits for the service, writes nobody twice and goes on by itself', async () => {
    const world = await amazonReady(kind)
    const { api, clock, ports, store } = world
    const news = await broadcastOf(world, await audienceOf(world, 40))
    api.state.account.dayMax = 30
    api.state.account.daySent = 5
    clock.now += 2 * MINUTE
    await news.send()
    for (let minute = 0; minute < 3; minute += 1) {
      clock.now += MINUTE
      await advanceDueBroadcasts(store, ports)
    }
    const some = api.state.sends.length
    expect(some).toBeGreaterThan(0)
    expect(some).toBeLessThan(40)
    expect(await news.read()).toMatchObject({ status: 'sending', pausedReason: 'service' })
    api.state.account.dayMax = 50_000
    clock.now += 11 * MINUTE
    await advanceDueBroadcasts(store, ports)
    expect(await news.read()).toMatchObject({ status: 'sent', pausedReason: null, recipients: 40 })
    const people = api.state.sends.flatMap(({ recipients }) => recipients)
    expect(new Set(people).size).toBe(40)
    expect(people).toHaveLength(40)
  }, 60_000)

  test('waits while Amazon has paused the workspace alone, and loses no reader', async () => {
    const world = await amazonReady(kind)
    const { api, clock, ports, store } = world
    const news = await broadcastOf(world, await audienceOf(world, 40))
    const [tenant] = Object.values(api.state.tenants)
    tenant!.sending = 'DISABLED'
    await news.send()
    for (let minute = 0; minute < 3; minute += 1) {
      clock.now += MINUTE
      await advanceDueBroadcasts(store, ports)
    }
    expect(api.state.sends).toHaveLength(0)
    expect(await news.read()).toMatchObject({
      status: 'sending',
      pausedReason: 'service',
      pausedDetail: expect.stringContaining('has paused the sending of this workspace'),
    })
    tenant!.sending = 'ENABLED'
    clock.now += LOOK
    await advanceDueBroadcasts(store, ports)
    expect(await news.read()).toMatchObject({ status: 'sent', pausedReason: null, pausedDetail: '', recipients: 40 })
    expect(new Set(api.state.sends.flatMap(({ recipients }) => recipients)).size).toBe(40)
    expect(api.state.sends).toHaveLength(40)
  }, 60_000)

  test('waits while the account is in the sandbox, and writes to everybody once Amazon lets it out', async () => {
    const world = await amazonReady(kind)
    const { api, clock, did, ports, store } = world
    const news = await broadcastOf(world, await audienceOf(world, 4))
    api.state.account.production = false
    api.state.boxed = ['reader1@example.com']
    clock.now += 2 * MINUTE
    expect((await news.send()).body).toMatchObject({
      status: 'sending',
      pausedReason: 'service',
      pausedDetail: expect.stringContaining('still in the sandbox'),
      recipients: 1,
      failed: 0,
      failedDetail: '',
    })
    const tries = did('SendEmail').length
    clock.now += LOOK - 2 * MINUTE
    await advanceDueBroadcasts(store, ports)
    expect(did('SendEmail')).toHaveLength(tries)
    api.state.account.production = true
    clock.now += 2 * MINUTE
    await advanceDueBroadcasts(store, ports)
    expect(await news.read()).toMatchObject({ status: 'sent', pausedReason: null, pausedDetail: '', recipients: 4, failed: 0 })
    expect(api.state.sends.flatMap(({ recipients }) => recipients).toSorted()).toEqual(readersTo(4))
  })

  test.each([
    ['has sent almost as many emails', ({ api }: World) => { api.state.account.daySent = api.state.account.dayMax }],
    ['has stopped the sending of this AWS account', ({ api }: World) => { api.state.account.enforcement = 'SHUTDOWN' }],
    ['did not accept the access key', ({ api }: World) => { api.fail('GetAccount', { status: 403, code: 'InvalidClientTokenId', message: 'The security token included in the request is invalid.', times: 9 }) }],
  ])('says that it waits before its first email: Amazon SES %s', async (said, trouble) => {
    const world = await amazonReady(kind)
    const { api, clock, ports, store, turn } = world
    const news = await broadcastOf(world, await audienceOf(world, 3))
    trouble(world)
    clock.now += 2 * MINUTE
    const waits = { status: 'scheduled', pausedReason: 'service', pausedDetail: expect.stringContaining(said) }
    expect((await news.send()).body).toMatchObject(waits)
    clock.now += MINUTE
    await advanceDueBroadcasts(store, ports)
    expect(await news.read()).toMatchObject(waits)
    expect(api.state.sends).toHaveLength(0)
    if (api.state.account.enforcement !== 'SHUTDOWN') return
    await turn()
    const { body } = await world.call('GET', API_PATHS.DASHBOARD_DOMAINS)
    const { events } = (await store.get('domains', WORKSPACE, body.data[0].id))!
    expect(events.at(-1)!.detail).toContain(said)
  })

  test('keeps why the last email that could not leave was refused', async () => {
    const world = await amazonReady(kind)
    const news = await broadcastOf(world, await audienceOf(world, 3))
    world.api.fail('SendEmail', { status: 400, code: 'BadRequestException', message: 'Local address contains control or whitespace' })
    const sent = { status: 'sent', recipients: 2, failed: 1, failedDetail: expect.stringContaining('control or whitespace'), pausedDetail: '' }
    expect((await news.send()).body).toMatchObject(sent)
    expect(await news.read()).toMatchObject(sent)
  })

  test('takes its turn beside another one', async () => {
    const world = await amazonReady(kind)
    const { api, clock, ports, store } = world
    const audienceId = await audienceOf(world, 60)
    const [first, second] = [await broadcastOf(world, audienceId, 'First'), await broadcastOf(world, audienceId, 'Second')]
    await first.send()
    await second.send()
    const before = api.state.sends.length
    clock.now += MINUTE
    const { deliverMany } = ports
    const slow = { ...ports, deliverMany: async (...given: Parameters<NonNullable<typeof deliverMany>>) => {
      clock.now += 16_000
      return deliverMany!(...given)
    } }
    await advanceDueBroadcasts(store, slow)
    const subjects = api.state.sends.slice(before).map(({ body }: any) => body.Content.Simple.Subject.Data)
    expect(new Set(subjects)).toEqual(new Set(['First', 'Second']))
  }, 60_000)
})

describe.each(Object.keys(STORES))('a server that has lost its way of sending, on the %s store', (kind) => {
  const LOST = 'Sending is not connected on this server right now.'

  const lost = ({ ports }: Pick<World, 'ports'>) => {
    const held = { ...ports }
    Object.assign(ports, platformPortsOf(null, {}))
    return () => Object.assign(ports, held)
  }

  test('refuses an email with the reason, and keeps none that nobody will send', async () => {
    const world = await amazonReady(kind)
    const { api, call, clock } = world
    const kept = async () => (await call('GET', EMAILS)).body.total
    const before = await kept()
    const found = lost(world)
    const refusal = { code: 'platform_unreachable', message: expect.stringContaining(LOST) }
    const scheduledAt = new Date(clock.now + HOUR).toISOString()
    for (const email of [letter, { ...letter, scheduledAt }]) {
      expect(await call('POST', EMAILS, email)).toMatchObject({ status: 503, body: { error: refusal } })
    }
    const batch = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails: [letter, { ...letter, to: 'grace@example.com' }] })
    expect(batch.body.data).toMatchObject([{ id: null, error: refusal }, { id: null, error: refusal }])
    expect(await kept()).toBe(before)
    const played = await call('POST', EMAILS, { ...letter, to: `delivered@${DASHBOARD_SANDBOX_DOMAIN}` })
    expect(played.body).toMatchObject({ mode: 'test' })
    found()
    expect((await call('POST', EMAILS, letter)).body.status).toBe('queued')
    expect(api.state.sends).toHaveLength(1)
  })

  test('holds back a broadcast and the step of an automation, and both go on once it is there again', async () => {
    const world = await amazonReady(kind)
    const { api, call, clock, ports, store } = world
    const news = await broadcastOf(world, await audienceOf(world, 3))
    const step = { id: 'welcome', kind: 'send_email', from: `hello@${SUB}`, subject: 'Welcome', html: '<p>Hi</p>' }
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'Welcome', trigger: { kind: 'event', event: 'person.joined' }, steps: [step] })
    const at = { id: made.body.id as string }
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, at))
    const found = lost(world)
    const run = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_ENROLL, at), { email: 'reader0@example.com' })
    const ran = async () => (await call('GET', fillPath(API_PATHS.DASHBOARD_RUN, { automationId: at.id, id: run.body.id }))).body
    const later = async (ms: number) => {
      clock.now += ms
      await advanceDueBroadcasts(store, ports)
      await advanceAutomations(store, ports)
    }
    await news.send()
    await later(5 * MINUTE)
    expect(await news.read()).toMatchObject({ status: 'scheduled', pausedReason: 'service', pausedDetail: LOST })
    expect(await ran()).toMatchObject({ status: 'running', steps: [{ outcome: 'waiting', detail: LOST }] })
    found()
    await later(16 * MINUTE)
    expect(await news.read()).toMatchObject({ status: 'sent', pausedReason: null, recipients: 3, failed: 0 })
    expect(await ran()).toMatchObject({ status: 'completed', steps: [{ outcome: 'sent' }] })
    expect(api.state.sends.flatMap(({ recipients }) => recipients).toSorted()).toEqual(['reader0@example.com', ...readersTo(3)].toSorted())
  })
})

describe.each(Object.keys(STORES))('an address suppressed by hand at Amazon SES on the %s store', (kind) => {
  test('is told to the webhooks once, since Amazon tells nobody', async () => {
    const { call, clock, drained, outbox } = await amazonReady(kind)
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/in', events: ['suppression.added', 'suppression.removed'] })
    const added = await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: 'stop@example.com' })
    expect(added.status).toBe(200)
    clock.now += 2 * MINUTE
    await drained()
    expect((await call('POST', API_PATHS.DASHBOARD_SUPPRESSIONS, { email: 'stop@example.com' })).status).toBe(200)
    expect(outbox.map(({ body }) => [body.type, body.data.email, body.data.reason])).toEqual([['suppression.added', 'stop@example.com', 'manual']])
    await call('DELETE', fillPath(API_PATHS.DASHBOARD_SUPPRESSION, { id: added.body.id }))
    expect(outbox.map(({ body }) => body.type)).toEqual(['suppression.added', 'suppression.removed'])
  })
})
