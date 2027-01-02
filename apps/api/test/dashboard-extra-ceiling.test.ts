import { afterEach, describe, expect, mock, setSystemTime, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_ROLE_SCOPES } from '#api/constants/dashboard'
import {
  DASHBOARD_EXTRA_LIMIT_MOST,
  DASHBOARD_EXTRA_WINDOW_MS,
} from '#api/constants/dashboard-extra-emails'
import { DASHBOARD_NOTICE_NEAR_SHARE } from '#api/constants/dashboard-notice-marks'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import {
  DASHBOARD_EMAILS_AT_CEILING,
  DASHBOARD_EMAILS_ON_HOLD,
  DASHBOARD_ROLE_BY_PROGRAM,
} from '#api/constants/dashboard-refusals'
import { fillPath } from '#api/constants/paths'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { updateBilling } from '#api/lib/dashboard/billing-ceiling'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { emailMoved } from '#api/lib/dashboard/email-move'
import { sendDueNotices } from '#api/lib/dashboard/notices-due'
import { settleEmails, takeEmails } from '#api/lib/dashboard/plan-usage'
import type { DashboardActor, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardLimitId } from '#api/types/types/dashboard'
import type { DashboardBillingInterval } from '#api/types/types/dashboard-sets'
import { networkBack, SENDER, STORES, stripeWorld, WORKSPACE } from '#api-test/stripe-world'

const MINUTE = 60_000
const HOUR = 3_600_000
const DAY = 86_400_000
const { pro, max } = DASHBOARD_PLANS
const FULL = pro.limits.transactional!
const NEWS = pro.limits.marketing!
const NEAR = Math.ceil(FULL * DASHBOARD_NOTICE_NEAR_SHARE)
const NOW = Date.UTC(2026, 10, 9, 10, 1)
const OWNER = 'ada@example.com'
const REACHED = 'extra-reached'
const JOINED = 'trial.started'

afterEach(() => {
  networkBack()
  mock.restore()
})

const iso = (at: number): string => new Date(at).toISOString()

const readersOf = (count: number, name: string): string[] =>
  Array.from({ length: count }, (_, index) => `${name}${index}@example.com`)

const slowed = (store: DashboardStore): DashboardStore => {
  const waits = [0, 3, 1, 2, 0, 1]
  let asked = 0
  return new Proxy(store, {
    get: (target, name) => {
      const held = Reflect.get(target, name)
      if (typeof held !== 'function') return held
      return async (...given: unknown[]) => {
        asked += 1
        await Bun.sleep(waits[asked % waits.length]!)
        const answer = await held.apply(target, given)
        await Bun.sleep(waits[(asked * 5) % waits.length]!)
        return answer
      }
    },
  })
}

const capped = async (
  kind: string,
  through?: (store: DashboardStore) => DashboardStore,
  interval: DashboardBillingInterval = 'month',
) => {
  setSystemTime(NOW)
  const world = await stripeWorld(kind, '', through)
  await world.buys('pro', interval)
  const ceiling = (extraLimit: unknown, key?: string) =>
    world.call('PATCH', API_PATHS.DASHBOARD_BILLING_EXTRA, { extraLimit }, key)
  const takes = async (limitId: DashboardLimitId, count: number, sent: number = count) => {
    const taking = await takeEmails(world.store, world.ports(), WORKSPACE, limitId, count)
    if (taking) await settleEmails(world.store, world.ports(), taking, sent)
    return taking !== null
  }
  const news = (count: number, sent?: number) => takes('marketing', count, sent)
  const extras = async (): Promise<number> => (await world.workspace()).extra.emails
  const refusal = async (to: string | string[], extra?: Record<string, unknown>) => {
    const { status, body } = await world.send(to, extra)
    return [status, body.error?.code, body.error?.message]
  }
  const letters = async (letter: string = REACHED) => {
    for (let run = 0; run < 3; run += 1) await sendDueNotices(world.store, world.ports())
    return world.mails.splice(0).filter((mail) => mail.letter === letter && mail.to === OWNER)
  }
  const later = (ms: number) => world.jump(Date.now() + ms)
  const told = () => world.stripe.uses.reduce((sum, { value }) => sum + value, 0)
  const goesOut = async (id: string) => {
    const email = (await world.store.get('emails', WORKSPACE, id))!
    await emailMoved(world.store, world.ports(), email, {
      id: `evt_${id}_sent`, type: 'email.sent', status: 'sent', at: Date.now(), detail: '', recipients: 1,
    })
  }
  const schedules = (to: string[], at: number) => world.send(to, { scheduledAt: iso(at) })
  const cancels = async (id: string) =>
    (await world.call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id }))).status
  return { ...world, cancels, ceiling, extras, goesOut, later, letters, news, refusal, schedules, takes, told }
}

type Capped = Awaited<ReturnType<typeof capped>>

const AT_CEILING = [403, 'email_limit', DASHBOARD_EMAILS_AT_CEILING.message]

const newsFor = async (world: Capped, names: string[], extra: Record<string, unknown> = {}) => {
  const audience = (await world.call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })).body
  for (const name of names) {
    await world.call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: `${name}@example.com`, audienceIds: [audience.id] })
  }
  const made = await world.call('POST', API_PATHS.DASHBOARD_BROADCASTS, {
    name: 'News', audienceId: audience.id, from: SENDER, subject: 'News', text: 'News {{unsubscribe_url}}',
  })
  expect(made.status).toBe(200)
  const sent = await world.call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: made.body.id }), extra)
  const turns = async () => {
    for (let turn = 0; turn < 4; turn += 1) await advanceDueBroadcasts(world.store, world.ports())
  }
  const row = async () => (await world.store.get('broadcasts', WORKSPACE, made.body.id))!
  return { sent, turns, row }
}

describe.each(Object.keys(STORES))('a ceiling for emails past the limit of a plan, on the %s store', (kind) => {
  test('is set, changed and taken off by a person, and the workspace says where it stands', async () => {
    const world = await capped(kind)
    expect((await world.workspace()).extra).toEqual({ emails: 0, cents: 0, limit: null })
    const set = await world.ceiling(10_000)
    expect([set.status, set.body.object, set.body.extra]).toEqual([200, 'workspace', { emails: 0, cents: 0, limit: 10_000 }])
    expect(await world.plan()).toMatchObject({ id: 'pro', extraEmailCents: 60, stopsAtLimit: false })
    expect((await world.ceiling(0)).body.extra.limit).toBe(0)
    expect(await world.plan()).toMatchObject({ id: 'pro', extraEmailCents: null, stopsAtLimit: true, owes: false })
    expect((await world.ceiling(null)).body.extra.limit).toBe(null)
    expect(await world.plan()).toMatchObject({ extraEmailCents: 60, stopsAtLimit: false })
    expect((await world.row()).extraLimit).toBe(null)
  })

  test('is a whole number from nothing up, and names the field when it is not', async () => {
    const world = await capped(kind)
    for (const wrong of [-1, 1.5, DASHBOARD_EXTRA_LIMIT_MOST + 1, '10', undefined]) {
      const { status, body } = await world.ceiling(wrong)
      expect([wrong, status, body.error.code]).toEqual([wrong, 422, 'validation_error'])
      expect(JSON.stringify(body.error)).toContain('extraLimit')
    }
    expect((await world.ceiling(DASHBOARD_EXTRA_LIMIT_MOST)).status).toBe(200)
    expect((await world.workspace()).extra.limit).toBe(DASHBOARD_EXTRA_LIMIT_MOST)
  })

  test('is for a person alone, and for a workspace that pays for a plan', async () => {
    const world = await capped(kind)
    const made = await world.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Leaked', access: 'full' })
    const key = made.body.token ?? made.body.key ?? made.body.secret
    expect(typeof key).toBe('string')
    await world.ceiling(100)
    const lifted = await world.ceiling(null, key)
    expect([lifted.status, lifted.body.error.code]).toEqual([403, 'forbidden'])
    expect((await world.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, key)).body.extra.limit).toBe(100)

    const byKey = {
      kind: 'session', workspaceId: WORKSPACE, userId: 'usr_grace', keyId: null, name: 'Grace Hopper',
      email: 'grace@example.com', image: null, role: 'admin', scopes: DASHBOARD_ROLE_SCOPES.admin,
      domainId: null, mode: 'live', byProgram: true,
    } as DashboardActor
    const context = { actor: byKey, store: world.store, ports: world.ports() }
    const asked = await updateBilling(context, { extraLimit: null }).catch((cause: unknown) => cause)
    expect(asked).toMatchObject({ code: 'forbidden', message: DASHBOARD_ROLE_BY_PROGRAM.message })
    expect((await world.row()).extraLimit).toBe(100)
    const own = await updateBilling({ ...context, actor: { ...byKey, byProgram: false } }, { extraLimit: 7 })
    expect(own.extra.limit).toBe(7)

    setSystemTime(NOW)
    const free = await stripeWorld(kind)
    const early = await free.call('PATCH', API_PATHS.DASHBOARD_BILLING_EXTRA, { extraLimit: 100 })
    expect([early.status, early.body.error.code]).toEqual([409, 'not_subscribed'])
    expect((await free.row()).extraLimit ?? null).toBe(null)
  })

  test('stops the sending there, with both kinds counted together, and says why', async () => {
    const world = await capped(kind)
    await world.used({ transactional: FULL - 2, marketing: NEWS })
    await world.ceiling(5)
    expect((await world.send(readersOf(3, 'a'))).status).toBe(200)
    expect(await world.extras()).toBe(1)
    expect(await world.news(3)).toBe(true)
    expect(await world.extras()).toBe(4)
    expect(await world.refusal(readersOf(2, 'b'))).toEqual(AT_CEILING)
    expect(await world.news(2)).toBe(false)
    expect((await world.send('c@example.com')).status).toBe(200)
    expect(await world.refusal('d@example.com')).toEqual(AT_CEILING)
    expect(await world.news(1)).toBe(false)
    const { extra, limits } = await world.workspace()
    expect(extra).toEqual({ emails: 5, cents: 0, limit: 5 })
    expect(limits.find(({ id }: any) => id === 'transactional').used).toBe(FULL + 2)
    expect(limits.find(({ id }: any) => id === 'marketing').used).toBe(NEWS + 3)
    expect((await world.row()).usage.extra).toBe(5)

    await world.ceiling(6)
    expect((await world.send('d@example.com')).status).toBe(200)
    expect(await world.refusal('e@example.com')).toEqual(AT_CEILING)
    await world.ceiling(null)
    expect((await world.send(readersOf(40, 'e'))).status).toBe(200)
    expect(await world.extras()).toBe(46)
    await world.later(2 * DASHBOARD_EXTRA_WINDOW_MS)
    expect(world.told()).toBe(46)
  })

  test('of nothing stops at the numbers of the plan, as a plan without extra emails does', async () => {
    const world = await capped(kind)
    await world.used({ transactional: FULL - 1, marketing: NEWS - 2 })
    await world.ceiling(0)
    expect((await world.send('a@example.com')).status).toBe(200)
    expect(await world.refusal('b@example.com')).toEqual(AT_CEILING)
    expect(await world.news(3)).toBe(false)
    expect(await world.news(2)).toBe(true)
    expect(await world.news(1)).toBe(false)
    await world.later(HOUR)
    expect([await world.extras(), world.told(), (await world.row()).usage.transactional]).toEqual([0, 0, FULL])
  })

  test('never refuses an email the plan includes, also once it is reached or was set below what was sent', async () => {
    const world = await capped(kind)
    await world.used({ transactional: FULL, marketing: NEWS - 3 })
    expect(await world.sends(8)).toBe(true)
    await world.ceiling(5)
    expect((await world.workspace()).extra).toEqual({ emails: 8, cents: 0, limit: 5 })
    expect(await world.refusal('a@example.com')).toEqual(AT_CEILING)
    expect(await world.news(4)).toBe(false)
    expect(await world.news(3)).toBe(true)
    expect(await world.news(1)).toBe(false)
    expect(await world.extras()).toBe(8)
    await world.ceiling(0)
    expect(await world.refusal('a@example.com')).toEqual(AT_CEILING)
    expect(await world.extras()).toBe(8)
    await world.later(2 * DASHBOARD_EXTRA_WINDOW_MS)
    expect(world.told()).toBe(8)
  })

  test('takes a batch whole or not at all, and a smaller one still fits', async () => {
    const world = await capped(kind)
    await world.used({ transactional: FULL })
    await world.ceiling(5)
    const batch = (count: number) =>
      world.call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, {
        emails: readersOf(count, `batch${count}`).map((to) => ({ from: SENDER, to, subject: 'One', text: 'One' })),
      })
    const over = await batch(6)
    expect([over.status, over.body.error.code, over.body.error.message]).toEqual(AT_CEILING)
    expect(await world.extras()).toBe(0)
    expect((await batch(5)).status).toBe(200)
    expect(await world.extras()).toBe(5)
    expect((await batch(1)).status).toBe(403)
  })

  test('is never passed by emails of the two kinds that are sent in the same moment', async () => {
    const world = await capped(kind, slowed)
    await world.used({ transactional: FULL - 3, marketing: NEWS - 2 })
    await world.ceiling(10)
    const answers = await Promise.all([
      ...readersOf(14, 'p').map(async (to) => (await world.send(to)).status === 200),
      ...Array.from({ length: 14 }, () => world.news(1)),
      world.takes('transactional', 4),
      world.news(3),
    ])
    const row = await world.row()
    const past = Math.max(0, row.usage.transactional! - FULL) + Math.max(0, row.usage.marketing! - NEWS)
    expect(past).toBeLessThanOrEqual(10)
    expect(past).toBeGreaterThan(0)
    expect(row.usage.extra).toBe(past)
    expect(answers.filter(Boolean).length).toBeGreaterThanOrEqual(5)
    await world.later(2 * DASHBOARD_EXTRA_WINDOW_MS)
    expect(world.told()).toBe(past)
    expect(await world.refusal(readersOf(11, 'q'))).toEqual(AT_CEILING)
  })

  test('counts a scheduled email when it is taken, and gives its place back when it is cancelled', async () => {
    const world = await capped(kind)
    await world.used({ transactional: FULL })
    await world.ceiling(5)
    const kept = await world.schedules(readersOf(4, 'a'), NOW + 3 * DAY)
    expect([kept.status, kept.body.status]).toEqual([200, 'scheduled'])
    expect([await world.extras(), (await world.row()).usage.transactional]).toEqual([4, FULL + 4])
    const over = await world.schedules(readersOf(2, 'b'), NOW + 3 * DAY)
    expect([over.status, over.body.error.code, over.body.error.message]).toEqual(AT_CEILING)
    expect(await world.cancels(kept.body.id)).toBe(200)
    expect([await world.extras(), (await world.row()).usage.transactional]).toEqual([0, FULL])
    const again = await world.schedules(readersOf(5, 'c'), NOW + 3 * DAY)
    expect(again.status).toBe(200)
    await world.later(3 * DAY)
    await world.goesOut(again.body.id)
    expect([await world.extras(), (await world.row()).usage.transactional]).toEqual([5, FULL + 5])
    await world.later(20 * MINUTE)
    expect(world.told()).toBe(5)
  })

  test('lets an email leave that was scheduled before it was set, and charges it', async () => {
    const world = await capped(kind)
    await world.used({ transactional: FULL })
    const early = await world.schedules(readersOf(3, 'a'), NOW + 2 * DAY)
    expect(early.status).toBe(200)
    expect([await world.extras(), (await world.row()).usage.transactional]).toEqual([0, FULL])
    await world.ceiling(0)
    expect(await world.refusal('b@example.com')).toEqual(AT_CEILING)
    await world.later(2 * DAY)
    await world.goesOut(early.body.id)
    expect((await world.row()).usage.transactional).toBe(FULL + 3)
    expect((await world.workspace()).extra).toEqual({ emails: 3, cents: 0, limit: 0 })
    await world.later(20 * MINUTE)
    expect(world.told()).toBe(3)
  })

  test('lets an email scheduled before it be moved, also once it is reached, and counts it when it leaves', async () => {
    const world = await capped(kind)
    await world.used({ transactional: FULL })
    const early = await world.schedules(readersOf(3, 'a'), NOW + 2 * DAY)
    await world.ceiling(2)
    expect(await world.sends(2)).toBe(true)
    expect(await world.refusal('b@example.com')).toEqual(AT_CEILING)
    const moved = await world.call('PATCH', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: early.body.id }), {
      scheduledAt: iso(NOW + 3 * DAY),
    })
    expect([moved.status, moved.body.scheduledAt]).toEqual([200, iso(NOW + 3 * DAY)])
    expect(await world.extras()).toBe(2)
    expect((await world.store.get('emails', WORKSPACE, early.body.id))!.countsLater).toBe(true)
    await world.later(3 * DAY)
    await world.goesOut(early.body.id)
    expect(await world.extras()).toBe(5)

    const none = await capped(kind)
    await none.used({ transactional: FULL })
    const kept = await none.schedules(readersOf(2, 'c'), NOW + 2 * DAY)
    await none.ceiling(0)
    const later = await none.call('PATCH', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: kept.body.id }), {
      scheduledAt: iso(NOW + 4 * DAY),
    })
    expect(later.status).toBe(200)
    expect((await none.store.get('emails', WORKSPACE, kept.body.id))!.countsLater).toBe(true)
  })

  test('refuses a broadcast larger than what is left, and holds one that comes due until it is raised', async () => {
    const world = await capped(kind)
    await world.used({ marketing: NEWS })
    await world.ceiling(2)
    const large = await newsFor(world, ['ada', 'grace', 'alan'])
    expect([large.sent.status, large.sent.body.error.code, large.sent.body.error.message]).toEqual(AT_CEILING)

    await world.ceiling(3)
    const planned = await newsFor(world, ['edsger', 'barbara', 'donald'], { scheduledAt: iso(NOW + DAY) })
    expect([planned.sent.status, planned.sent.body]).toMatchObject([200, { status: 'scheduled' }])
    await world.used({ transactional: FULL })
    expect(await world.sends(1)).toBe(true)
    await world.later(DAY + MINUTE)
    await planned.turns()
    expect(world.mailer.state.emails).toHaveLength(2)
    expect(await planned.row()).toMatchObject({ status: 'sending', pausedReason: 'limit' })
    expect(await world.extras()).toBe(3)
    expect((await planned.row()).dueAt).toBeGreaterThan(Date.now())

    await world.ceiling(4)
    expect((await planned.row()).dueAt).toBeLessThanOrEqual(Date.now())
    await planned.turns()
    expect(world.mailer.state.emails).toHaveLength(3)
    expect(await planned.row()).toMatchObject({ status: 'sent' })
    expect(await world.extras()).toBe(4)
  })

  test('pauses an automation that would send past it, and starts it again once it is raised', async () => {
    const world = await capped(kind)
    await world.used({ transactional: FULL })
    await world.ceiling(1)
    const { id } = (
      await world.call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
        name: 'Welcome',
        trigger: { kind: 'event', event: JOINED },
        steps: [{ id: 'hello', kind: 'send_email', from: SENDER, subject: 'Hello', html: '<p>Hello</p>' }],
      })
    ).body
    await world.call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id }))
    const signs = async (email: string) => {
      await world.call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name: JOINED, email })
      await advanceAutomations(world.store, world.ports())
    }
    const state = async () => {
      const { status, pausedReason } = (await world.call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id }))).body
      return { status, pausedReason }
    }
    const minutes = async (count: number) => {
      for (let minute = 0; minute < count; minute += 1) {
        await world.later(MINUTE)
        await advanceAutomations(world.store, world.ports())
      }
    }
    await signs('first@example.com')
    await signs('second@example.com')
    expect(world.mailer.state.emails.map((each) => (each.body.to as string[])[0])).toEqual(['first@example.com'])
    expect(await state()).toEqual({ status: 'paused', pausedReason: 'limit' })
    expect(await world.extras()).toBe(1)
    await minutes(3)
    expect(await state()).toEqual({ status: 'paused', pausedReason: 'limit' })

    await world.ceiling(2)
    await minutes(2)
    expect(world.mailer.state.emails.map((each) => (each.body.to as string[])[0])).toEqual([
      'first@example.com',
      'second@example.com',
    ])
    expect(await state()).toEqual({ status: 'active', pausedReason: null })
    expect(await world.extras()).toBe(2)
  })

  test('tells the owner once when it is reached, and again when a higher one is', async () => {
    const world = await capped(kind)
    await world.used({ transactional: FULL })
    await world.ceiling(3)
    expect(await world.sends(2)).toBe(true)
    expect(await world.letters()).toEqual([])
    expect((await world.send('a@example.com')).status).toBe(200)
    const [letter, ...more] = await world.letters()
    expect(more).toEqual([])
    expect(letter!.subject).toBe('Acme Mail has reached its ceiling for extra emails')
    expect(letter!.text).toContain('this month: 3 past what its Pro plan includes')
    expect(letter!.text).toContain('until the count starts again on 1 December 2026')
    expect(letter!.text).toContain('settings?tab=billing')
    expect(await world.refusal('b@example.com')).toEqual(AT_CEILING)
    expect(await world.refusal('c@example.com')).toEqual(AT_CEILING)
    expect(await world.letters()).toEqual([])

    await world.ceiling(5)
    expect(await world.sends(2)).toBe(true)
    expect((await world.letters()).map(({ text }) => text.includes('this month: 5 past what'))).toEqual([true])
    await world.ceiling(null)
    expect(await world.sends(200)).toBe(true)
    expect(await world.letters()).toEqual([])
  })

  test('tells the owner when it is set at or below what the month already has', async () => {
    const world = await capped(kind)
    await world.used({ transactional: FULL })
    expect(await world.sends(50)).toBe(true)
    await world.ceiling(100)
    expect(await world.letters()).toEqual([])
    await world.ceiling(10)
    const [letter, ...more] = await world.letters()
    expect(more).toEqual([])
    expect(letter!.subject).toBe('Acme Mail has reached its ceiling for extra emails')
    expect(letter!.text).toContain(
      'now has a ceiling of 10 extra emails a month, and this month already has 50 past what its Pro plan includes',
    )
    expect(letter!.text).toContain('Every email the plan does not include is refused from here on')
    expect(await world.refusal('a@example.com')).toEqual(AT_CEILING)
    await world.ceiling(10)
    expect(await world.letters()).toEqual([])
    await world.ceiling(0)
    expect(
      (await world.letters()).map(({ text }) => text.includes('a ceiling of 0 extra emails a month, and this month already has 50')),
    ).toEqual([true])
    await world.ceiling(50)
    expect((await world.letters()).map(({ text }) => text.includes('a ceiling of 50 extra emails a month'))).toEqual([true])
    await world.ceiling(51)
    expect(await world.letters()).toEqual([])
    await world.ceiling(null)
    expect(await world.letters()).toEqual([])

    const none = await capped(kind)
    await none.used({ transactional: FULL })
    await none.ceiling(0)
    expect(await none.letters()).toEqual([])
  })

  test('tells nobody that it is reached while emails that count toward it can still come back', async () => {
    const world = await capped(kind)
    await world.used({ transactional: FULL })
    await world.ceiling(5)
    const open = await takeEmails(world.store, world.ports(), WORKSPACE, 'transactional', 3)
    expect(await world.takes('transactional', 2)).toBe(true)
    expect(await world.refusal('a@example.com')).toEqual(AT_CEILING)
    expect(await world.letters()).toEqual([])
    await settleEmails(world.store, world.ports(), open!, 0)
    expect(await world.extras()).toBe(2)
    expect(await world.letters()).toEqual([])
    expect(await world.takes('transactional', 3)).toBe(true)
    expect((await world.letters()).map(({ text }) => text.includes('this month: 5 past what'))).toEqual([true])

    const sent = await capped(kind)
    await sent.used({ transactional: FULL })
    await sent.ceiling(5)
    const first = await takeEmails(sent.store, sent.ports(), WORKSPACE, 'transactional', 3)
    expect(await sent.takes('transactional', 2)).toBe(true)
    expect(await sent.letters()).toEqual([])
    await settleEmails(sent.store, sent.ports(), first!, 3)
    expect((await sent.letters()).map(({ text }) => text.includes('this month: 5 past what'))).toEqual([true])
  })

  test('says what the month has when emails scheduled before it take the month past it', async () => {
    const world = await capped(kind)
    await world.used({ transactional: FULL })
    const large = await world.schedules(readersOf(10, 'a'), NOW + 2 * DAY)
    await world.ceiling(5)
    expect(await world.sends(3)).toBe(true)
    expect(await world.letters()).toEqual([])
    await world.later(2 * DAY)
    await world.goesOut(large.body.id)
    const [crossed, ...more] = await world.letters()
    expect(more).toEqual([])
    expect(crossed!.text).toContain('has more extra emails this month than its ceiling of 5: 13 so far')
    expect(crossed!.text).toContain('scheduled while there was no ceiling still leave, and they are charged')
    expect(crossed!.text).not.toContain('this month: 5 past what')

    const reached = await capped(kind)
    await reached.used({ transactional: FULL })
    const early = [
      await reached.schedules(readersOf(4, 'b'), NOW + 2 * DAY),
      await reached.schedules(readersOf(6, 'c'), NOW + 2 * DAY),
    ]
    await reached.ceiling(5)
    expect(await reached.sends(5)).toBe(true)
    expect((await reached.letters()).map(({ text }) => text.includes('this month: 5 past what'))).toEqual([true])
    await reached.later(2 * DAY)
    await reached.goesOut(early[0]!.body.id)
    const [passed, ...rest] = await reached.letters()
    expect(rest).toEqual([])
    expect(passed!.subject).toBe('Acme Mail has reached its ceiling for extra emails')
    expect(passed!.text).toContain('than its ceiling of 5: 9 so far')
    await reached.goesOut(early[1]!.body.id)
    expect(await reached.letters()).toEqual([])
    expect(await reached.extras()).toBe(15)

    const none = await capped(kind)
    await none.used({ transactional: FULL })
    const kept = await none.schedules(readersOf(2, 'd'), NOW + 2 * DAY)
    await none.ceiling(0)
    await none.later(2 * DAY)
    await none.goesOut(kept.body.id)
    expect((await none.letters()).map(({ text }) => text.includes('than its ceiling of 0: 2 so far'))).toEqual([true])
  })

  test('is named by the letters about the number of the plan', async () => {
    const world = await capped(kind)
    await world.used({ transactional: FULL - 1 })
    await world.ceiling(10_000)
    expect(await world.sends(1)).toBe(true)
    const [reached] = await world.letters('usage-reached')
    expect(reached!.text).toContain('It stops at the ceiling for extra emails set under Billing, 10,000 a month')
    expect(reached!.text).toContain('$0.60')

    const none = await capped(kind)
    await none.used({ transactional: FULL - 1 })
    await none.ceiling(0)
    expect(await none.sends(1)).toBe(true)
    const [stopped] = await none.letters('usage-reached')
    expect(stopped!.text).toContain('Extra emails are switched off for this workspace under Billing')
    expect(stopped!.text).not.toContain('$0.60')

    const full = await capped(kind)
    await full.used({ marketing: NEWS, transactional: FULL - 1 })
    await full.ceiling(2)
    expect(await full.news(2)).toBe(true)
    expect(await full.sends(1)).toBe(true)
    const [held] = await full.letters('usage-reached')
    expect(held!.text).toContain('Sending them has stopped, and starts again on 1 December 2026.')
    expect(held!.text).toContain('The ceiling for extra emails set under Billing, 2 a month, is reached')
    expect(held!.text).not.toContain('Sending goes on')
    expect(held!.text).not.toContain('$0.60')
    expect(await full.refusal('z@example.com')).toEqual(AT_CEILING)

    const close = await capped(kind)
    await close.used({ marketing: NEWS, transactional: NEAR - 1 })
    await close.ceiling(2)
    expect(await close.news(2)).toBe(true)
    expect(await close.sends(1)).toBe(true)
    const [near] = await close.letters('usage-near')
    expect(near!.text).toContain('At 100,000, sending them stops until the count starts again on 1 December 2026.')
    expect(near!.text).toContain('The ceiling for extra emails set under Billing, 2 a month, is reached')
    expect(near!.text).not.toContain('sending goes on')

    const below = await capped(kind)
    await below.used({ marketing: NEWS, transactional: FULL - 1 })
    expect(await below.news(50)).toBe(true)
    await below.ceiling(10)
    expect(await below.sends(1)).toBe(true)
    const [under] = await below.letters('usage-reached')
    expect(under!.text).toContain('Sending them has stopped')
    expect(under!.text).toContain('10 a month, is reached')
  })

  test('counts what a smaller plan sent past its number when the workspace moves to a larger one', async () => {
    const world = await capped(kind)
    await world.used({ transactional: FULL })
    await world.ceiling(10)
    expect(await world.sends(6)).toBe(true)
    await world.moves('max')
    expect((await world.plan()).id).toBe('max')
    await world.used({ transactional: max.limits.transactional! })
    expect(await world.sends(5)).toBe(false)
    expect(await world.sends(4)).toBe(true)
    expect(await world.refusal('a@example.com')).toEqual(AT_CEILING)
  })

  test('starts again with the month, and tells the owner again when that month reaches it', async () => {
    const world = await capped(kind)
    await world.used({ transactional: FULL })
    await world.ceiling(2)
    expect(await world.sends(2)).toBe(true)
    expect(await world.refusal('a@example.com')).toEqual(AT_CEILING)
    expect(await world.letters()).toHaveLength(1)
    await world.jump((await world.row()).plan.renewsAt + MINUTE)
    expect((await world.workspace()).extra).toEqual({ emails: 0, cents: 0, limit: 2 })
    await world.used({ transactional: FULL - 1 })
    expect(await world.sends(3)).toBe(true)
    expect(await world.refusal('a@example.com')).toEqual(AT_CEILING)
    const [letter, ...more] = await world.letters()
    expect(more).toEqual([])
    expect(letter!.text).toContain('until the count starts again on 1 January 2027')
  })

  test('steps back while an invoice for extra emails is open, and holds again once it is paid', async () => {
    const world = await capped(kind, undefined, 'year')
    await world.used({ transactional: FULL })
    await world.ceiling(60_000)
    expect(await world.sends(50_000)).toBe(true)
    await world.later(HOUR)
    world.stripe.declines = true
    while (!world.stripe.invoices.some(({ status }) => status === 'open')) await world.onward()
    expect(await world.plan()).toMatchObject({ id: 'pro', owes: true, extraEmailCents: null, stopsAtLimit: true })
    expect((await world.workspace()).extra.limit).toBe(60_000)
    await world.used({ transactional: FULL })
    const stopped = await world.send('a@example.com')
    expect([stopped.status, stopped.body.error.code, stopped.body.error.message]).toEqual([
      403,
      'email_limit',
      DASHBOARD_EMAILS_ON_HOLD.message,
    ])
    expect((await world.ceiling(10)).status).toBe(200)
    expect(await world.letters()).toEqual([])
    expect((await world.ceiling(60_000)).status).toBe(200)

    world.stripe.declines = false
    world.stripe.settles(world.stripe.invoices.find(({ status }) => status === 'open')!.id)
    await world.deliver()
    expect(await world.plan()).toMatchObject({ id: 'pro', owes: false, extraEmailCents: 60, stopsAtLimit: false })
    expect(await world.sends(60_001)).toBe(false)
    expect(await world.sends(60_000)).toBe(true)
    expect(await world.refusal('b@example.com')).toEqual(AT_CEILING)
  })
})
