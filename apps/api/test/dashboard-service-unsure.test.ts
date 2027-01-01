import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { handOverHeldEmails } from '#api/lib/dashboard/email-holds'
import { fakeAmazonSes } from '#api/testing/fake-amazon-ses'
import { fakeCloudflareEmail } from '#api/testing/fake-cloudflare-email'
import { amazonWorld, envOf, HOUR, KEY, letter, MINUTE, STORES, SUB, WORKSPACE } from '#api-test/amazon-ses-world'
import { addressesOf, cloudflareWorld, TOKEN } from '#api-test/cloudflare-world'
import { virtualTime } from '#api-test/virtual-time'

const EMAILS = API_PATHS.DASHBOARD_EMAILS
const BATCH = API_PATHS.DASHBOARD_EMAIL_BATCH
const SECOND = 1_000
const UNSURE = 'The sending service did not answer, so it is not certain that it took this email.'
const PAUSED = { status: 400, code: 'SendingPausedException', message: 'Paused' }
const NEW_KEY = { ...KEY, accessKeyId: 'AKIAIOSFODNN7ANOTHER' }
const AMAZON_SEND = 'FromEmailAddress'
const CLOUDFLARE_SEND = '/email/sending/send'

type Fetcher = typeof fetch
type Between = (seen: { isSend: boolean; text: string; go: () => Promise<Response> }) => Promise<Response>

const timedOut = () => new DOMException('The operation timed out.', 'TimeoutError')

const watched = <Api extends { fetcher: unknown }>(real: Api, between: Between): Api => {
  const fetcher = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input)
    const { body } = init ?? {}
    const text = body instanceof Uint8Array ? new TextDecoder().decode(body) : String(body ?? '')
    const isSend = url.endsWith(CLOUDFLARE_SEND) || text.includes(AMAZON_SEND)
    return between({ isSend, text, go: () => (real.fetcher as Fetcher)(input, init) })
  }) as Fetcher
  return { ...real, fetcher }
}

const amazonOf = async (kind: string, between: Between = ({ go }) => go(), given: Partial<Parameters<typeof amazonWorld>[1]> = {}) => {
  const clock = given.clock ?? { now: Date.now() }
  const real = fakeAmazonSes(KEY, () => clock.now)
  const world = amazonWorld(kind, { ...given, clock, api: watched(real, between) })
  await world.ready()
  await world.drained()
  return { ...world, readersOf: () => real.state.sends.flatMap(({ recipients }) => recipients) }
}

const cloudflareOf = async (kind: string, between: Between = ({ go }) => go()) => {
  const clock = { now: Date.now() }
  const real = fakeCloudflareEmail(TOKEN, () => clock.now)
  const world = cloudflareWorld(kind, { clock, api: watched(real, between) })
  await world.receives()
  return { ...world, readersOf: () => real.state.sends.flatMap(({ body }) => addressesOf(body.to)) }
}

const SERVICES: Record<string, (kind: string, between?: Between) => ReturnType<typeof amazonOf> | ReturnType<typeof cloudflareOf>> = {
  'Amazon SES': amazonOf,
  'Cloudflare Email': cloudflareOf,
}

const heldBack = () => {
  const gate = { slow: true, held: 0, release: (): void => {} }
  const opened = new Promise<void>((resolve) => {
    gate.release = resolve
  })
  const between: Between = async ({ isSend, go }) => {
    const answer = await go()
    if (gate.slow && isSend) {
      gate.held += 1
      await opened
    }
    return answer
  }
  const reached = async (count: number) => {
    while (gate.held < count) await Bun.sleep(1)
  }
  return { gate, between, reached }
}

const automationOf = async ({ call }: Pick<Awaited<ReturnType<typeof amazonOf>>, 'call'>, step: Record<string, unknown> = {}) => {
  await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'reader@example.com' })
  const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
    name: 'Receipt',
    trigger: { kind: 'event', event: 'order.paid' },
    settings: { respectUnsubscribes: false },
    steps: [{ id: 'receipt', kind: 'send_email', from: `shop@${SUB}`, subject: 'Your receipt', html: '<p>Thanks</p>', ...step }],
  })
  const at = { id: made.body.id as string }
  expect((await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, at))).body.status).toBe('active')
  const enrolled = async (email = 'reader@example.com') => {
    const { body } = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_ENROLL, at), { email })
    return async () => (await call('GET', fillPath(API_PATHS.DASHBOARD_RUN, { automationId: at.id, id: body.id }))).body
  }
  return { enrolled }
}

const broadcastOf = async ({ call }: Pick<Awaited<ReturnType<typeof amazonOf>>, 'call'>, people: number) => {
  const audience = await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Product news' })
  for (let person = 0; person < people; person += 1) {
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: `reader${person}@example.com`, audienceIds: [audience.body.id] })
  }
  const { body } = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', audienceId: audience.body.id, from: `news@${SUB}`, html: '<p>Hi</p>' })
  return {
    send: () => call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: body.id })),
    read: async () => (await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: body.id }))).body,
  }
}

const eachOnce = (readers: string[]) => expect(readers.toSorted()).toEqual([...new Set(readers)].toSorted())

describe.each(Object.keys(STORES).flatMap((kind) => Object.keys(SERVICES).map((service) => [service, kind])))('%s on the %s store', (service, kind) => {
  test('sends what came due while it did not answer, each email once', async () => {
    const hole = { open: false }
    const world = await SERVICES[service]!(kind, ({ go }) => (hole.open ? Promise.reject(timedOut()) : go()))
    const { call, clock, ports, readersOf, store } = world
    const { enrolled } = await automationOf(world)
    const scheduledAt = new Date(clock.now + HOUR).toISOString()
    const ids: string[] = []
    for (const name of ['ada', 'grace', 'linus']) {
      ids.push((await call('POST', EMAILS, { ...letter, to: `${name}@example.com`, scheduledAt })).body.id)
    }
    clock.now += HOUR + 1
    hole.open = true
    const run = await enrolled()
    for (let minute = 0; minute < 60; minute += 1) {
      if (minute === 4) {
        hole.open = false
        expect((await run()).steps).toMatchObject([{ outcome: 'waiting', detail: UNSURE }])
        for (const id of ids) expect((await store.get('emails', WORKSPACE, id))!).toMatchObject({ status: 'queued', providerId: null })
      }
      await handOverHeldEmails(store, ports)
      await advanceAutomations(store, ports)
      clock.now += MINUTE + 1
    }
    eachOnce(readersOf())
    expect(readersOf()).toHaveLength(4)
    expect((await run()).status).toBe('completed')
    for (const id of ids) expect((await store.get('emails', WORKSPACE, id))!.providerId).toBeTruthy()
  })

  test('is not said to have an email while it is away, and sends it once under its key when it is back', async () => {
    const hole = { open: false }
    const { call, clock, readersOf } = await SERVICES[service]!(kind, ({ go }) => (hole.open ? Promise.reject(timedOut()) : go()))
    const send = () => call('POST', EMAILS, letter, { 'Idempotency-Key': 'order-1' })
    hole.open = true
    for (let turn = 0; turn < 3; turn += 1) {
      const unsure = await send()
      expect([unsure.status, unsure.body.error.code]).toEqual([409, 'send_unsure'])
    }
    hole.open = false
    clock.now += 11 * SECOND
    const sent = await send()
    expect(sent.status).toBe(200)
    expect((await send()).body).toEqual(sent.body)
    expect(readersOf()).toEqual(['ada@example.com'])
  })

  test('is handed an email once when the request is repeated while the first one is still at work', async () => {
    const { between, gate, reached } = heldBack()
    const { call, clock, readersOf } = await SERVICES[service]!(kind, between)
    const send = () => call('POST', EMAILS, letter, { 'Idempotency-Key': 'order-1' })
    const first = send()
    await reached(1)
    gate.slow = false
    for (const seconds of [30, 31, 240]) {
      clock.now += seconds * SECOND
      const again = await send()
      expect([again.status, again.body.error.code]).toEqual([409, 'idempotency_busy'])
    }
    gate.release()
    const done = await first
    expect(done.status).toBe(200)
    expect((await send()).body).toEqual(done.body)
    expect(readersOf()).toEqual(['ada@example.com'])
  })

  test('is handed a batch once when the request is repeated while the first one is still at work', async () => {
    const { between, gate, reached } = heldBack()
    const { call, clock, readersOf } = await SERVICES[service]!(kind, between)
    const emails = ['ada', 'grace'].map((name) => ({ ...letter, to: `${name}@example.com` }))
    const send = () => call('POST', BATCH, { emails }, { 'Idempotency-Key': 'batch-1' })
    const first = send()
    await reached(1)
    clock.now += 61 * SECOND
    expect((await send()).body.error.code).toBe('idempotency_busy')
    gate.slow = false
    gate.release()
    const done = await first
    expect(done.body).toMatchObject({ sent: 2, failed: 0 })
    expect((await send()).body).toEqual(done.body)
    expect(readersOf().toSorted()).toEqual(['ada@example.com', 'grace@example.com'])
  })

  test('leaves the key of a batch free when it took nothing of it, and keeps the answer once it took one', async () => {
    const away = { is: true }
    const { call, clock, readersOf } = await SERVICES[service]!(kind, ({ isSend, text, go }) =>
      isSend && (away.is || text.includes('grace@')) ? Promise.reject(new TypeError('fetch failed')) : go(),
    )
    const emails = ['ada', 'grace'].map((name) => ({ ...letter, to: `${name}@example.com` }))
    const send = () => call('POST', BATCH, { emails }, { 'Idempotency-Key': 'batch-1' })
    const nothing = await send()
    expect(nothing.body).toMatchObject({ sent: 0, failed: 2 })
    expect(nothing.body.data.map(({ error }: any) => error.code)).toEqual(['platform_unreachable', 'platform_unreachable'])
    away.is = false
    clock.now += MINUTE
    const partly = await send()
    expect(partly.body).toMatchObject({ sent: 1, failed: 1 })
    expect((await send()).body).toEqual(partly.body)
    expect(readersOf()).toEqual(['ada@example.com'])
  })

  test('is handed the answer of an inbox once when its draft is sent again while the first send is still at work', async () => {
    const { between, gate, reached } = heldBack()
    const { call, clock, readersOf } = await SERVICES[service]!(kind, between)
    const inbox = await call('POST', API_PATHS.DASHBOARD_INBOXES, { address: `support@${SUB}`, name: 'Support' })
    const draft = await call('POST', API_PATHS.DASHBOARD_DRAFTS, { inbox: inbox.body.id, to: 'grace@example.net', subject: 'Hello', text: 'Here is your answer' })
    const send = () => call('POST', fillPath(API_PATHS.DASHBOARD_DRAFT_SEND, { id: draft.body.id }))
    const first = send()
    await reached(1)
    gate.slow = false
    for (const seconds of [60, 61, 240]) {
      clock.now += seconds * SECOND
      const again = await send()
      expect([again.status, again.body.error.code]).toEqual([409, 'draft_sent'])
    }
    gate.release()
    expect((await first).status).toBe(200)
    expect(readersOf()).toEqual(['grace@example.net'])
  })

  test('is given a step written to a name and an address', async () => {
    const world = await SERVICES[service]!(kind)
    const { enrolled } = await automationOf(world, { to: 'José Pérez <jose@example.com>' })
    expect((await (await enrolled())()).status).toBe('completed')
    const [sent] = world.api.state.sends
    if ('recipients' in sent!) expect(sent.recipients).toEqual(['jose@example.com'])
    else expect(sent!.body.to).toEqual([{ address: 'jose@example.com', name: 'José Pérez' }])
  })
})

describe.each(Object.keys(STORES))('Amazon SES on the %s store', (kind) => {
  test('takes a batch longer than a minute once, however slow the account is', async () => {
    const { clock, run, wait } = virtualTime()
    const real = fakeAmazonSes(KEY, () => clock.now)
    const world = amazonWorld(kind, { api: real, clock, wait })
    await run(world.ready())
    real.state.account.rate = 1
    clock.now += 2 * MINUTE
    const emails = Array.from({ length: 80 }, (_, person) => ({ ...letter, to: `reader${person}@example.com` }))
    const send = () => world.call('POST', BATCH, { emails }, { 'Idempotency-Key': 'batch-1' })
    const started = clock.now
    const first = send()
    const second = (async () => {
      while (clock.now - started < MINUTE + SECOND) await Bun.sleep(1)
      return send()
    })()
    const done = await run(first)
    expect(clock.now - started).toBeGreaterThan(MINUTE)
    expect(done.body).toMatchObject({ sent: 80, failed: 0 })
    expect((await run(second)).body.error?.code).toBe('idempotency_busy')
    const readers = real.state.sends.flatMap(({ recipients }) => recipients)
    eachOnce(readers)
    expect(readers).toHaveLength(80)
  }, 30_000)

  test('keeps the doubt about an email whose repeat meets another failure', async () => {
    const failures = {
      throttled: { times: 4, status: 429, code: 'TooManyRequestsException', message: 'Maximum sending rate exceeded.' },
      quota: { times: 1, status: 400, code: 'LimitExceededException', message: 'Daily message quota exceeded.' },
      down: null,
    }
    for (const fault of Object.values(failures)) {
      const { api, call, clock, drained, readersOf } = await amazonOf(kind)
      const send = () => call('POST', EMAILS, letter, { 'Idempotency-Key': 'order-1' })
      api.state.silent = true
      api.fail('SendEmail', { lost: true, kept: true })
      expect((await send()).body.error.code).toBe('send_unsure')
      if (fault) api.fail('SendEmail', fault)
      else api.state.down = true
      const again = await send()
      expect([again.status, again.body.error.code]).toEqual([409, 'send_unsure'])
      api.state.down = false
      api.state.silent = false
      clock.now += 11 * MINUTE
      api.tell(api.state.sends[0]!.messageId, 'Send')
      await drained()
      expect((await send()).status).toBe(200)
      expect(readersOf()).toEqual(['ada@example.com'])
    }
  })

  test('keeps that doubt when the server starts again, whatever the next try meets', async () => {
    const { api, clock, store, ...first } = await amazonOf(kind)
    const again = { 'Idempotency-Key': 'order-1' }
    api.fail('SendEmail', { lost: true })
    api.state.silent = true
    expect((await first.call('POST', EMAILS, letter, again)).body.error.code).toBe('send_unsure')
    const [{ answer }] = (await store.rows('idempotency', { workspaceId: WORKSPACE, limit: 1, offset: 0 })) as { answer: string }[]
    const { doubted } = JSON.parse(answer)
    const { call } = amazonWorld(kind, { api, clock, store })
    const send = () => call('POST', EMAILS, letter, again)
    api.state.down = true
    const away = await send()
    expect([away.status, away.body.error.code]).toEqual([409, 'send_unsure'])
    api.state.down = false
    api.fail('SendEmail', { status: 400, code: 'MessageRejected', message: 'Refused' })
    const refused = await send()
    expect([refused.status, refused.body.error.code]).toEqual([422, 'send_refused'])
    const sent = await send()
    expect([sent.status, sent.body.id]).toEqual([200, doubted])
    expect((await send()).body).toEqual(sent.body)
  })

  test('frees the key again when a repeat is refused for good and nothing is in doubt', async () => {
    const { api, call, readersOf } = await amazonOf(kind)
    const send = () => call('POST', EMAILS, letter, { 'Idempotency-Key': 'order-1' })
    api.fail('SendEmail', { status: 400, code: 'MessageRejected', message: 'Refused' })
    expect((await send()).status).toBe(422)
    expect((await send()).status).toBe(200)
    expect(readersOf()).toEqual(['ada@example.com'])
  })

  test('lets a step that waits for it go on when one other failure comes in between', async () => {
    for (const meets of ['down', 'broken']) {
      const world = await amazonOf(kind)
      const { api, clock, ports, readersOf, store } = world
      const { enrolled } = await automationOf(world)
      const later = async (ms: number) => {
        clock.now += ms + 1
        await advanceAutomations(store, ports)
      }
      api.fail('SendEmail', { times: 5, ...PAUSED })
      const run = await enrolled()
      for (const pause of [5 * MINUTE, 15 * MINUTE, HOUR, HOUR]) await later(pause)
      if (meets === 'down') api.state.down = true
      else api.fail('SendEmail', { status: 500, code: 'InternalServiceErrorException', message: 'Broken' })
      await later(HOUR)
      expect((await run()).status).toBe('running')
      expect(readersOf()).toHaveLength(0)
      api.state.down = false
      await later(HOUR)
      expect((await run()).status).toBe('completed')
      expect(readersOf()).toEqual(['reader@example.com'])
    }
  })

  test('gives a step up about a day after it began to wait', async () => {
    const world = await amazonOf(kind)
    const { api, clock, ports, store } = world
    const { enrolled } = await automationOf(world)
    api.fail('SendEmail', { times: 100, ...PAUSED })
    const run = await enrolled()
    const since = clock.now
    while ((await run()).status === 'running') {
      clock.now += HOUR / 4 + 1
      await advanceAutomations(store, ports)
    }
    expect((await run()).status).toBe('failed')
    expect(Math.round((clock.now - since) / HOUR)).toBeWithin(20, 28)
  })

  test('has what waits go out once its key may do again what connects the workspace', async () => {
    const world = await amazonOf(kind)
    const { api, call, clock, readersOf, store } = world
    const made = await call('POST', EMAILS, { ...letter, scheduledAt: new Date(clock.now + HOUR).toISOString() })
    const news = await broadcastOf(world, 3)
    const { enrolled } = await automationOf(world)
    api.state.key = NEW_KEY
    api.state.lacking = ['ses:CreateTenant', 'ses:GetTenant', 'ses:CreateConfigurationSet', 'ses:GetConfigurationSet', 'sns:CreateTopic', 'sqs:CreateQueue', 'ses:CreateTenantResourceAssociation']
    const later = amazonWorld(kind, { env: envOf(NEW_KEY), store, api, clock })
    expect((await later.call('POST', EMAILS, letter)).status).toBeGreaterThanOrEqual(409)
    await later.call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: (await news.read()).id }))
    const run = await enrolled()
    clock.now += HOUR + 1
    const turned = async (minutes: number) => {
      for (let minute = 0; minute < minutes; minute += 5) {
        await handOverHeldEmails(store, later.ports)
        await advanceAutomations(store, later.ports)
        await advanceDueBroadcasts(store, later.ports)
        clock.now += 5 * MINUTE + 1
      }
    }
    await turned(4 * 60)
    expect((await store.get('emails', WORKSPACE, made.body.id))!.status).toBe('queued')
    expect(await news.read()).toMatchObject({ status: 'sending', pausedReason: 'service', failed: 0 })
    const waiting = await run()
    expect(waiting).toMatchObject({ status: 'running' })
    expect(waiting.steps.at(-1)).toMatchObject({ outcome: 'waiting', detail: expect.stringContaining('may not do this at AWS') })
    expect(readersOf()).toHaveLength(0)
    api.state.lacking = []
    await turned(3 * 60)
    expect((await store.get('emails', WORKSPACE, made.body.id))!.providerId).toBeTruthy()
    expect(await news.read()).toMatchObject({ status: 'sent', failed: 0 })
    expect((await run()).status).toBe('completed')
    expect(readersOf().toSorted()).toEqual(['ada@example.com', 'reader0@example.com', 'reader1@example.com', 'reader2@example.com', 'reader@example.com'])
  })

  test('sends a broadcast to everybody else when the email of one reader is never settled, and counts that one as failed', async () => {
    for (const fault of ['broken', 'silent']) {
      const tries = { count: 0 }
      const world = await amazonOf(kind, ({ isSend, text, go }) => {
        if (!isSend || !text.includes('reader3@example.com')) return go()
        tries.count += 1
        if (fault === 'silent') return Promise.reject(timedOut())
        return Promise.resolve(Response.json({ message: 'Broken' }, { status: 500, headers: { 'x-amzn-errortype': 'InternalServiceErrorException' } }))
      })
      const { api, clock, ports, readersOf, store } = world
      api.state.account.rate = 500
      clock.now += 2 * MINUTE
      const news = await broadcastOf(world, 60)
      await news.send()
      for (let turn = 0; turn < 10; turn += 1) {
        clock.now += MINUTE
        await advanceDueBroadcasts(store, ports)
      }
      expect(readersOf()).toHaveLength(59)
      for (let turn = 0; turn < 40; turn += 1) {
        clock.now += HOUR
        await advanceDueBroadcasts(store, ports)
      }
      expect(await news.read()).toMatchObject({ status: 'sent', failed: 1 })
      eachOnce(readersOf())
      expect(readersOf()).toHaveLength(59)
      expect(tries.count).toBeWithin(1, 4)
    }
  })
})

describe.each(Object.keys(STORES))('Cloudflare Email on the %s store', (kind) => {
  test('has the reports of an email find it also when the first one came before its answer was lost', async () => {
    const hooks: { reported: (() => Promise<unknown>) | null } = { reported: null }
    const world = await cloudflareOf(kind, async ({ isSend, go }) => {
      const answer = await go()
      const { reported } = hooks
      if (!isSend || !reported) return answer
      hooks.reported = null
      await reported()
      throw timedOut()
    })
    const { api, call, clock, outbox, ports, readersOf, store, told } = world
    await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/in', events: ['email.sent', 'email.delivered', 'email.complained'] })
    const made = await call('POST', EMAILS, { ...letter, scheduledAt: new Date(clock.now + MINUTE).toISOString() })
    clock.now += MINUTE + 1
    const about = () => ({ messageId: api.state.sends.at(-1)!.messageId, recipient: 'ada@example.com', subject: 'Hi' })
    hooks.reported = () => told('delivered', about())
    await handOverHeldEmails(store, ports)
    clock.now += MINUTE
    await told('complained', { ...about(), complaint: { type: 'abuse' } } as Parameters<typeof told>[1])
    const row = (await store.get('emails', WORKSPACE, made.body.id))!
    expect(row).toMatchObject({ status: 'complained', providerId: about().messageId })
    expect(outbox.map(({ body }) => body.type)).toEqual(['email.sent', 'email.delivered', 'email.complained'])
    expect(readersOf()).toEqual(['ada@example.com'])
  })

  test('gives a report to no email when two could be meant', async () => {
    const lost = { next: false }
    const world = await cloudflareOf(kind, async ({ isSend, go }) => {
      const answer = await go()
      if (isSend && lost.next) throw timedOut()
      return answer
    })
    const { api, call, told } = world
    lost.next = true
    const send = (key: string) => call('POST', EMAILS, letter, { 'Idempotency-Key': key })
    expect((await send('one')).body.error.code).toBe('send_unsure')
    expect((await send('two')).body.error.code).toBe('send_unsure')
    lost.next = false
    const [first] = api.state.sends
    expect(await told('delivered', { messageId: first!.messageId, recipient: 'ada@example.com', subject: 'Hi' })).toEqual({ acked: 0, retried: 1 })
    expect(world.cloudflare!.sends.holderOf(first!.messageId)).toBeNull()
  })
})
