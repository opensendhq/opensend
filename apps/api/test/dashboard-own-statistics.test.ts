import type {
  DashboardEmailRow,
  DashboardStore,
  DashboardSuppression,
  DashboardSuppressionPort,
} from '#api/types/interfaces/dashboard'
import {
  DOMAIN as OPEN_EMAIL_DOMAIN,
  letter as openEmailLetter,
  openEmailWorld,
} from '#api-test/open-email-world'
import {
  cloudflareWorld,
  letter as cloudflareLetter,
  SUB as CLOUDFLARE_DOMAIN,
} from '#api-test/cloudflare-world'
import {
  amazonWorld,
  letter as amazonLetter,
  SUB as AMAZON_DOMAIN,
} from '#api-test/amazon-ses-world'
import { DASHBOARD_STATISTICS_LISTED_PATIENCE_MS } from '#api/constants/dashboard-statistics'
import type { DashboardStatisticsQuery } from '#api/types/interfaces/dashboard-statistics'
import {
  DASHBOARD_PLATFORM_EVENTS,
  DASHBOARD_PLATFORM_SEND_KEY,
} from '#api/constants/dashboard-platform'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { handOverHeldEmails } from '#api/lib/dashboard/email-holds'
import { ownStatistics } from '#api/lib/dashboard/own-statistics'
import { outcomesAfter } from '#api/lib/dashboard/recipient-outcomes'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { API_PATHS } from '#api/constants/api-paths'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import { describe, expect, test } from 'bun:test'
import { fillPath } from '#api/constants/paths'

const WORKSPACE = 'ws_counted'
const HOUR = 3_600_000
const DAY = 24 * HOUR
const MIDNIGHT = Date.UTC(2026, 11, 12)
const ADA = 'ada@example.com'
const BOB = 'bob@example.com'
const CY = 'cy@example.com'
const WEEK: DashboardStatisticsQuery = {
  since: MIDNIGHT - 6 * DAY,
  until: MIDNIGHT + DAY,
  grain: 'day',
}
const NOTHING = {
  sent: 0,
  recipients: 0,
  delivered: 0,
  bounced: 0,
  complained: 0,
  failed: 0,
  uncertain: 0,
  pending: 0,
}

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(),
  d1: () => d1DashboardStore(sqliteD1()),
}

let made = 0

const emailOf = (given: Partial<DashboardEmailRow> = {}): DashboardEmailRow => {
  made += 1
  const createdAt = given.createdAt ?? MIDNIGHT + 9 * HOUR
  return {
    id: `em_${String(made).padStart(6, '0')}`,
    workspaceId: WORKSPACE,
    createdAt,
    updatedAt: createdAt,
    from: 'Acme <hello@acme.test>',
    to: [ADA],
    cc: [],
    bcc: [],
    replyTo: null,
    headers: {},
    tags: {},
    attachments: [],
    scheduledAt: null,
    templateId: null,
    topicId: null,
    automation: null,
    subject: 'Hi',
    html: '<p>Hi</p>',
    text: 'Hi',
    status: 'sent',
    mode: 'live',
    domain: 'acme.test',
    broadcastId: null,
    providerId: `msg_${made}`,
    events: [],
    ...given,
  }
}

const eventsOf = (...types: string[]) =>
  types.map((type) => ({ type, at: MIDNIGHT, detail: '' })) as DashboardEmailRow['events']

const entryOf = (email: string, reason: DashboardSuppression['reason']): DashboardSuppression => ({
  id: email,
  email,
  reason,
  detail: null,
  removable: true,
  createdAt: MIDNIGHT,
})

const listOf = (entries: DashboardSuppression[]) => {
  const asked: { cursor?: string; limit: number }[] = []
  const port: DashboardSuppressionPort = {
    tellsAdded: true,
    pageMost: 2,
    list: async (_workspaceId, { cursor, limit }) => {
      asked.push({ cursor, limit })
      const at = Number(cursor ?? 0)
      const hasMore = at + limit < entries.length
      return {
        items: entries.slice(at, at + limit),
        hasMore,
        next: hasMore ? String(at + limit) : null,
      }
    },
    add: () => Promise.reject(new Error('not asked')),
    get: () => Promise.reject(new Error('not asked')),
    remove: () => Promise.reject(new Error('not asked')),
  }
  return { asked, port }
}

const counting = (
  kind: string,
  {
    list = null,
    wait = (ms) => (ms === 0 ? Promise.resolve() : new Promise(() => undefined)),
  }: { list?: DashboardSuppressionPort | null; wait?: (ms: number) => Promise<void> } = {},
) => {
  const inner = STORES[kind]!()
  const clock = { now: MIDNIGHT + 10 * HOUR, costs: 0 }
  const reads = { emails: 0 }
  const store: DashboardStore = {
    ...inner,
    rows: (async (collection: any, query: any) => {
      reads.emails += 1
      clock.now += clock.costs
      return inner.rows(collection, query)
    }) as DashboardStore['rows'],
  }
  const port = ownStatistics(store, list, { now: () => clock.now, wait })
  const keep = (...rows: Partial<DashboardEmailRow>[]) => inner.putMany('emails', rows.map(emailOf))
  const read = (query: Partial<DashboardStatisticsQuery> = {}) =>
    port.read(WORKSPACE, { ...WEEK, ...query })
  return { store: inner, clock, reads, port, keep, read }
}

describe('where each recipient stands after a report', () => {
  const { EMAIL_BOUNCED, EMAIL_DELIVERED, EMAIL_OPENED } = DASHBOARD_PLATFORM_EVENTS
  const after = (given: Partial<DashboardEmailRow>, type: string, people: string[]) =>
    outcomesAfter(emailOf({ to: [ADA, BOB], ...given }), {
      id: 'ev_1',
      type,
      status: 'sent',
      at: MIDNIGHT,
      detail: '',
      recipients: people.length,
      people,
    })

  test('keeps the worse news, whichever of two reports comes last', () => {
    const bounced = after({}, EMAIL_BOUNCED, [`Ada <${ADA.toUpperCase()}>`])
    expect(bounced).toEqual({ [ADA]: 'bounced' })
    expect(after({ outcomes: bounced }, EMAIL_DELIVERED, [ADA, BOB])).toEqual({
      [ADA]: 'bounced',
      [BOB]: 'delivered',
    })
    expect(after({ outcomes: { [ADA]: 'delivered' } }, EMAIL_BOUNCED, [ADA])).toEqual({
      [ADA]: 'bounced',
    })
  })

  test('names nobody the email did not go to, and nobody for an open', () => {
    expect(after({ to: [ADA], bcc: [BOB] }, EMAIL_DELIVERED, [BOB, CY])).toEqual({
      [BOB]: 'delivered',
    })
    expect(after({}, EMAIL_DELIVERED, [CY])).toBeUndefined()
    expect(after({}, EMAIL_OPENED, [ADA])).toBeUndefined()
  })
})

describe.each(Object.keys(STORES))(
  'the statistics a server counts itself on the %s store',
  (kind) => {
    test('count each email that was handed over, and each recipient once by where it stands', async () => {
      const { keep, read } = counting(kind)
      await keep(
        { status: 'delivered', outcomes: { [ADA]: 'delivered' } },
        {
          to: [`Ada <${ADA.toUpperCase()}>`],
          cc: [BOB],
          bcc: [CY, ADA],
          status: 'bounced',
          outcomes: { [ADA]: 'delivered', [BOB]: 'bounced' },
        },
        { status: 'complained', outcomes: { [ADA]: 'complained' } },
        { status: 'failed', outcomes: { [ADA]: 'failed' } },
        { status: 'failed', providerId: null, outcomes: { [ADA]: 'suppressed' } },
        { status: 'scheduled', providerId: null, scheduledAt: MIDNIGHT + 20 * DAY },
        { status: 'queued', providerId: null },
        { status: 'canceled', scheduledAt: MIDNIGHT + DAY },
        { status: 'delivered', mode: 'test', outcomes: { [ADA]: 'delivered' } },
        { status: 'failed', providerId: null },
        { workspaceId: 'ws_other', status: 'delivered', outcomes: { [ADA]: 'delivered' } },
        { createdAt: WEEK.since - 1, status: 'delivered', outcomes: { [ADA]: 'delivered' } },
        { createdAt: WEEK.until, status: 'delivered', outcomes: { [ADA]: 'delivered' } },
      )
      const reading = await read()
      expect(reading.totals).toEqual({
        sent: 7,
        recipients: 9,
        delivered: 2,
        bounced: 1,
        complained: 1,
        failed: 1,
        uncertain: 1,
        pending: 2,
      })
      expect(reading.buckets).toEqual([
        { key: '2026-12-12', sent: 7, delivered: 2, bounced: 1, complained: 1, failed: 1 },
      ])
      expect(reading).toMatchObject({ timezone: null, suppressed: [] })
    })

    test('read an email from before its recipients were noted by its status and its events', async () => {
      const { keep, read } = counting(kind)
      await keep(
        { status: 'opened', events: eventsOf('sent', 'delivered', 'opened') },
        { status: 'clicked', events: eventsOf('sent', 'clicked') },
        {
          to: [ADA, BOB],
          status: 'clicked',
          events: eventsOf('sent', 'delivered', 'delivered', 'opened', 'clicked', 'opened'),
        },
        { to: [ADA, BOB], status: 'bounced', events: eventsOf('sent', 'bounced', 'delivered') },
        { to: [ADA, BOB, CY], status: 'delivered', events: eventsOf('sent', 'delivered') },
        {
          to: [ADA, BOB],
          status: 'complained',
          events: eventsOf('sent', 'delivered', 'delivered', 'complained'),
        },
      )
      expect((await read()).totals).toEqual({
        ...NOTHING,
        sent: 6,
        recipients: 11,
        delivered: 7,
        bounced: 1,
        complained: 1,
        pending: 2,
      })
      expect((await read({ recipient: BOB })).totals).toEqual({
        ...NOTHING,
        sent: 4,
        recipients: 4,
        delivered: 1,
        uncertain: 3,
      })
    })

    test('are narrowed to a sender, a recipient and every tag that is asked for', async () => {
      const { keep, read } = counting(kind)
      await keep(
        {
          from: 'News <News@Acme.test>',
          tags: { campaign: 'welcome', plan: 'pro' },
          status: 'delivered',
          outcomes: { [ADA]: 'delivered' },
        },
        {
          from: 'news@acme.test',
          to: [ADA, BOB],
          tags: { campaign: 'farewell' },
          status: 'bounced',
          outcomes: { [ADA]: 'delivered', [BOB]: 'bounced' },
        },
        { to: [BOB], status: 'delivered', outcomes: { [BOB]: 'delivered' } },
      )
      expect((await read({ sender: 'news@acme.test' })).totals).toMatchObject({
        sent: 2,
        recipients: 3,
        delivered: 2,
        bounced: 1,
      })
      expect((await read({ recipient: BOB })).totals).toMatchObject({
        sent: 2,
        recipients: 2,
        delivered: 1,
        bounced: 1,
      })
      expect((await read({ recipient: CY })).totals).toEqual(NOTHING)
      expect((await read({ tags: ['campaign'] })).totals.sent).toBe(2)
      expect((await read({ tags: ['campaign:welcome'] })).totals.sent).toBe(1)
      expect((await read({ tags: ['campaign', 'plan:pro'] })).totals.sent).toBe(1)
      expect((await read({ tags: ['campaign:farewell', 'plan'] })).totals.sent).toBe(0)
      expect((await read({ tags: ['constructor'] })).totals.sent).toBe(0)
    })

    test('cut the days in the time zone that is asked for, and the hours and the minutes', async () => {
      const { keep, read } = counting(kind)
      await keep(
        { createdAt: MIDNIGHT - 2 * HOUR },
        { createdAt: MIDNIGHT - HOUR },
        { createdAt: MIDNIGHT + 30 * 60_000, outcomes: { [ADA]: 'delivered' } },
      )
      const counts = async (query: Partial<DashboardStatisticsQuery>) =>
        (await read(query)).buckets.map(({ key, sent, delivered }) => [key, sent, delivered])
      expect(await counts({})).toEqual([
        ['2026-12-11', 2, 0],
        ['2026-12-12', 1, 1],
      ])
      const berlin = {
        since: WEEK.since - HOUR,
        until: WEEK.until - HOUR,
        timezone: 'Europe/Berlin',
      }
      expect(await counts(berlin)).toEqual([
        ['2026-12-11', 1, 0],
        ['2026-12-12', 2, 1],
      ])
      expect((await read(berlin)).timezone).toBe('Europe/Berlin')
      const two = { since: MIDNIGHT - DAY, until: MIDNIGHT + DAY }
      expect((await counts({ ...two, grain: 'hour' })).map(([, sent]) => sent)).toEqual([1, 1, 1])
      expect(
        (await counts({ since: MIDNIGHT, until: MIDNIGHT + DAY, grain: 'minute' })).map(
          ([, sent]) => sent,
        ),
      ).toEqual([1])
    })

    test('reach past a thousand emails, many of them from the same moment', async () => {
      const { keep, read, reads } = counting(kind)
      const moments = [MIDNIGHT - DAY, MIDNIGHT + HOUR, MIDNIGHT + HOUR + 1]
      await keep(
        ...Array.from({ length: 2_500 }, (_, index) => ({
          createdAt: moments[index % 10 === 0 ? 0 : index % 10 === 1 ? 2 : 1],
          status: 'delivered' as const,
          outcomes: { [ADA]: 'delivered' as const },
        })),
      )
      const reading = await read()
      expect(reading.totals).toMatchObject({ sent: 2_500, recipients: 2_500, delivered: 2_500 })
      expect(reading.buckets.map(({ sent }) => sent)).toEqual([250, 2_250])
      expect(reads.emails).toBe(3)
    })

    test('tell marketing from the rest, and name the eight addresses that sent the most', async () => {
      const { keep, read } = counting(kind)
      await keep(
        { broadcastId: 'bc_1' },
        { marketing: true },
        {},
        ...Array.from({ length: 9 }, (_, index) =>
          Array.from({ length: index + 2 }, () => ({ from: `S${index} <S${index}@acme.test>` })),
        ).flat(),
      )
      const { kinds, senders, totals } = await read()
      expect(kinds).toEqual([
        { kind: 'transactional', sent: totals.sent - 2 },
        { kind: 'marketing', sent: 2 },
      ])
      expect(senders).toHaveLength(8)
      expect(senders[0]).toEqual({ address: 's8@acme.test', sent: 10 })
      expect(senders.slice(-2)).toEqual([
        { address: 's2@acme.test', sent: 4 },
        { address: 'hello@acme.test', sent: 3 },
      ])
    })

    test('count the suppression list by reason, page by page, and leave it out of a narrowed question', async () => {
      const list = listOf([
        entryOf(ADA, 'manual'),
        entryOf(BOB, 'complaint'),
        entryOf(CY, 'bounce'),
        entryOf('d@example.com', 'bounce'),
        entryOf('e@example.com', 'bounce'),
      ])
      const { read, clock } = counting(kind, { list: list.port })
      expect((await read()).suppressed).toEqual([
        { reason: 'bounce', addresses: 3 },
        { reason: 'complaint', addresses: 1 },
        { reason: 'manual', addresses: 1 },
      ])
      expect(list.asked).toEqual([
        { cursor: undefined, limit: 2 },
        { cursor: '2', limit: 2 },
        { cursor: '4', limit: 2 },
      ])
      for (const narrowed of [{ sender: ADA }, { recipient: ADA }, { tags: ['campaign'] }]) {
        expect((await read(narrowed)).suppressed).toEqual([])
      }
      clock.now += 59_000
      await read()
      expect(list.asked).toHaveLength(3)
      clock.now += 2_000
      await read()
      expect(list.asked).toHaveLength(6)
    })

    test('are answered without the list when the service refuses it or takes too long, and with it once it is there', async () => {
      const refusing = { ...listOf([]).port, list: () => Promise.reject(new Error('no')) }
      const refused = counting(kind, { list: refusing })
      await refused.keep({})
      expect(await refused.read()).toMatchObject({ totals: { sent: 1 }, suppressed: [] })

      let answer = (): void => undefined
      const silent = new Promise<void>((resolve) => {
        answer = resolve
      })
      const { port } = listOf([entryOf(ADA, 'manual')])
      const waits: number[] = []
      const slow = counting(kind, {
        list: { ...port, list: async (...given) => silent.then(() => port.list(...given)) },
        wait: async (ms) => {
          waits.push(ms)
        },
      })
      await slow.keep({})
      expect(await slow.read()).toMatchObject({ totals: { sent: 1 }, suppressed: [] })
      expect(waits).toContain(DASHBOARD_STATISTICS_LISTED_PATIENCE_MS)
      answer()
      await Bun.sleep(5)
      expect((await slow.read()).suppressed).toEqual([{ reason: 'manual', addresses: 1 }])
    })

    test('are counted once for everyone who asks at the same time, and kept the longer the longer it took', async () => {
      const { keep, read, reads, clock } = counting(kind)
      await keep({})
      const both = await Promise.all([read(), read()])
      expect(both[0]).toEqual(both[1])
      expect(reads.emails).toBe(1)
      await read({ sender: ADA })
      expect(reads.emails).toBe(2)

      clock.costs = 400
      await read()
      expect(reads.emails).toBe(3)
      await keep({})
      clock.now += 7_000
      expect((await read()).totals.sent).toBe(1)
      clock.now += 1_001
      expect((await read()).totals.sent).toBe(2)

      clock.costs = 60_000
      clock.now += 10_000
      await read()
      clock.now += 299_000
      const asked = reads.emails
      await read()
      expect(reads.emails).toBe(asked)
      clock.now += 1_001
      await read()
      expect(reads.emails).toBe(asked + 1)
    })

    test('ask again after a count that failed', async () => {
      const { keep, store, clock } = counting(kind)
      await keep({})
      const broken = { on: true }
      const failing = ownStatistics(
        {
          ...store,
          rows: ((...given: Parameters<DashboardStore['rows']>) =>
            broken.on
              ? Promise.reject(new Error('busy'))
              : store.rows(...given)) as DashboardStore['rows'],
        },
        null,
        { now: () => clock.now, wait: async () => undefined },
      )
      await expect(failing.read(WORKSPACE, WEEK)).rejects.toThrow('busy')
      broken.on = false
      expect((await failing.read(WORKSPACE, WEEK)).totals.sent).toBe(1)
    })
  },
)

describe.each(Object.keys(STORES))(
  'the statistics of a server that sends through another service, on the %s store',
  (kind) => {
    const TWO = { to: [ADA, BOB], cc: CY }
    const THREE_OUTCOMES = {
      sent: 1,
      recipients: 3,
      delivered: 1,
      bounced: 1,
      complained: 1,
      failed: 0,
      uncertain: 0,
      pending: 0,
    }

    test('are there for OpenEmail, which reports each recipient by itself', async () => {
      const { call, events, domainAdded, store } = openEmailWorld(kind)
      await domainAdded()
      const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...openEmailLetter, ...TWO })
      const sender = `hello@${OPEN_EMAIL_DOMAIN}`
      const figures = async () =>
        (await call('GET', `${API_PATHS.DASHBOARD_METRICS_STATISTICS}?sender=${sender}`)).body
      expect(await figures()).toMatchObject({
        connected: true,
        totals: { ...NOTHING, sent: 1, recipients: 3, pending: 3 },
      })
      const about = (recipient: string) => ({
        deliveryId: `${DASHBOARD_PLATFORM_SEND_KEY}${sent.body.id}#rcpt:${recipient}`,
        recipient,
      })
      await events([
        { type: 'email.relayed', data: { ...about(ADA), dkim: 'pass' } },
        {
          type: 'email.failed',
          data: { ...about(BOB), reason: 'rejected', smtpReply: '550 5.1.1 no such user' },
        },
        { type: 'email.relayed', data: { ...about(CY), dkim: 'pass' } },
        { type: 'email.complained', data: { recipient: CY, suppressed: true } },
      ])
      expect((await store.get('emails', 'ws_demo', sent.body.id))!.outcomes).toEqual({
        [ADA]: 'delivered',
        [BOB]: 'bounced',
        [CY]: 'complained',
      })
      const after = await figures()
      expect(after.totals).toEqual(THREE_OUTCOMES)
      expect(after.senders).toEqual([{ address: sender, sent: 1 }])
      expect(after.series.at(-1)).toMatchObject({
        sent: 1,
        delivered: 1,
        bounced: 1,
        complained: 1,
      })
    })

    test('are there for Cloudflare Email', async () => {
      const { call, domainAdded, told, store } = cloudflareWorld(kind)
      await domainAdded()
      const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...cloudflareLetter, ...TWO })
      const { providerId } = (await store.get('emails', 'ws_demo', sent.body.id))!
      const about = (recipient: string) => ({ recipient, subject: 'Hi', messageId: providerId! })
      await told('delivered', about(ADA))
      await told('bounced', { ...about(BOB), bounce: { type: 'hard', reason: '550 no such user' } })
      await told('delivered', about(CY))
      await told('complained', { ...about(CY), complaint: { type: 'abuse' } })
      const { body } = await call(
        'GET',
        `${API_PATHS.DASHBOARD_METRICS_STATISTICS}?sender=hello@${CLOUDFLARE_DOMAIN}`,
      )
      expect(body).toMatchObject({ connected: true, totals: THREE_OUTCOMES })
    })

    test('are there for Amazon SES', async () => {
      const world = amazonWorld(kind)
      await world.ready()
      const { body: sent } = await world.call('POST', API_PATHS.DASHBOARD_EMAILS, {
        ...amazonLetter,
        ...TWO,
      })
      await world.told(sent.id, 'Delivery', { recipients: [ADA, CY] })
      await world.told(sent.id, 'Bounce', {
        bounceType: 'Permanent',
        bounceSubType: 'General',
        bouncedRecipients: [{ emailAddress: BOB }],
      })
      await world.told(sent.id, 'Complaint', { complainedRecipients: [{ emailAddress: CY }] })
      const { body } = await world.call(
        'GET',
        `${API_PATHS.DASHBOARD_METRICS_STATISTICS}?sender=hello@${AMAZON_DOMAIN}`,
      )
      expect(body).toMatchObject({ connected: true, totals: THREE_OUTCOMES })
    })

    test('count an email to an address on the list as sent, and its recipient as nothing else', async () => {
      const { api, call, domainAdded, store } = cloudflareWorld(kind)
      await domainAdded()
      api.state.faults.push({
        status: 400,
        code: null,
        message: 'email.sending.error.email.recipient_suppressed',
      })
      const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, cloudflareLetter)
      expect((await store.get('emails', 'ws_demo', sent.body.id))!.outcomes).toEqual({
        [ADA]: 'suppressed',
      })
      const { body } = await call(
        'GET',
        `${API_PATHS.DASHBOARD_METRICS_STATISTICS}?sender=hello@${CLOUDFLARE_DOMAIN}`,
      )
      expect(body.totals).toEqual({ ...NOTHING, sent: 1, recipients: 1 })
    })

    test('say the same of a scheduled email whose address is on the list when its time comes', async () => {
      const { api, call, clock, domainAdded, ports, store } = cloudflareWorld(kind)
      await domainAdded()
      const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
        ...cloudflareLetter,
        scheduledAt: new Date(clock.now + 60_000).toISOString(),
      })
      expect(sent.body.status).toBe('scheduled')
      api.state.faults.push({
        status: 400,
        code: null,
        message: 'email.sending.error.email.recipient_suppressed',
      })
      clock.now += 120_000
      await handOverHeldEmails(store, ports)
      expect((await store.get('emails', 'ws_demo', sent.body.id))!).toMatchObject({
        status: 'failed',
        outcomes: { [ADA]: 'suppressed' },
      })
    })

    test('tell the marketing of an automation from its other emails', async () => {
      const world = amazonWorld(kind)
      await world.ready()
      const email = {
        kind: 'send_email',
        from: `hello@${AMAZON_DOMAIN}`,
        subject: 'Hello',
        text: 'Hello',
      }
      for (const respectUnsubscribes of [true, false]) {
        const made = await world.call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
          name: `Welcome ${respectUnsubscribes}`,
          trigger: { kind: 'event', event: 'person.joined' },
          settings: { respectUnsubscribes },
          steps: [{ ...email, id: 'welcome' }],
        })
        const live = await world.call(
          'POST',
          fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id }),
        )
        expect(live.body.status).toBe('active')
      }
      await world.call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: ADA })
      await world.call('POST', API_PATHS.DASHBOARD_EVENT_SEND, {
        name: 'person.joined',
        email: ADA,
      })
      await advanceAutomations(world.store, world.ports)
      const { body } = await world.call(
        'GET',
        `${API_PATHS.DASHBOARD_METRICS_STATISTICS}?sender=hello@${AMAZON_DOMAIN}`,
      )
      expect(body.kinds).toEqual([
        { kind: 'marketing', sent: 1 },
        { kind: 'transactional', sent: 1 },
      ])
    })
  },
)
