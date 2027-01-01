import { describe, expect, test } from 'bun:test'
import { DASHBOARD_LIMIT_IDS, DASHBOARD_ROLE_SCOPES } from '#api/constants/dashboard'
import { DASHBOARD_RUN_CRASHED } from '#api/constants/dashboard-automations'
import { DASHBOARD_FREE_PLAN } from '#api/constants/dashboard-defaults'
import { DASHBOARD_TEXT_MONTH_MAX, DASHBOARD_TEXT_USAGE } from '#api/constants/dashboard-text'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { contactRoomOf } from '#api/lib/dashboard/contact-rows'
import { memoryFiles } from '#api/lib/dashboard/files'
import { ensureHome } from '#api/lib/dashboard/membership'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import { dashboardMethods } from '#api/lib/dashboard/methods'
import { planLimitsOf, takeEmails } from '#api/lib/dashboard/plan-usage'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { storageRoomOf } from '#api/lib/dashboard/storage'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { textLeftNow } from '#api/lib/dashboard/text-room'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardContext, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'

const SECRET = 'a-test-secret-of-thirty-two-characters'
const SENDER = 'Acme <hello@mail.example.com>'
const ADA = 'ada@example.com'
const TRIP_MS = 1
const DAY = 86_400_000
const KINDS = ['memory', 'd1']

type Hook = (name: string, given: unknown[]) => Promise<unknown> | undefined

const watched = (store: DashboardStore, hooks: Hook[]): DashboardStore =>
  new Proxy(store, {
    get(target, name) {
      const real = Reflect.get(target, name)
      if (typeof real !== 'function') return real
      return async (...given: unknown[]) => {
        await Bun.sleep(TRIP_MS)
        for (const hook of Array.from(hooks)) await hook(String(name), given)
        return real.apply(target, given)
      }
    },
  })

const worldOf = async (kind: string) => {
  const kept = kind === 'd1' ? d1DashboardStore(sqliteD1()) : memoryDashboardStore()
  const hooks: Hook[] = []
  const store = watched(kept, hooks)
  const mailed: string[] = []
  const during: { send: (() => Promise<unknown>) | null } = { send: null }
  const clock = { now: Date.now() }
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    apiUrl: 'https://api.example.com',
    files: memoryFiles(),
    sign: (value) => signedWith(SECRET, value),
    deliver: async ({ email }) => {
      const { send } = during
      during.send = null
      await send?.()
      mailed.push(email.subject)
      return { accepted: true, detail: '', providerId: `p_${mailed.length}` }
    },
  }
  const workspaceId = await ensureHome(kept, ports, { id: 'user_test', name: 'Owner', email: 'owner@example.com', image: null })
  const home = await kept.get('workspaces', workspaceId, workspaceId)
  await kept.put('workspaces', { ...home!, plan: { ...home!.plan, id: 'pro', name: 'Pro' } })
  await kept.put('domains', {
    id: 'dom_mail', workspaceId, createdAt: clock.now, updatedAt: clock.now, name: 'mail.example.com', region: 'us-east-1', status: 'verified', openTracking: true, clickTracking: true, platformDomainId: 'platform_mail', platformRouteId: null, records: [], events: [],
  })
  const later: Promise<unknown>[] = []
  const actor: DashboardContext['actor'] = {
    kind: 'session', workspaceId, userId: 'user_test', keyId: null, name: 'Owner', email: 'owner@example.com', image: null, role: 'owner', scopes: DASHBOARD_ROLE_SCOPES.owner, domainId: null, mode: 'live',
  }
  const callOn = (context: DashboardContext) => async (name: string, input: Record<string, unknown>): Promise<any> => {
    const method = dashboardMethods().find((each) => each.name === name)
    if (!method) throw new Error(`there is no method ${name}`)
    return runDashboardMethod(method, context, input)
  }
  const call = callOn({ store, ports, actor, defer: (work) => void later.push(work) })
  const aside = callOn({ store: kept, ports, actor })
  const settled = async () => {
    while (later.length > 0) await Promise.allSettled(later.splice(0))
  }
  const flow = async (event: string, steps: Record<string, unknown>[], settings: Record<string, unknown> = {}) => {
    const { id } = await aside('automations.create', { name: 'Flow', trigger: { kind: 'event', event }, steps, settings })
    await aside('automations.publish', { id })
    const runs = async () => (await aside('runs.list', { automationId: id })).data as { id: string; status: string; reason: string | null }[]
    return {
      id,
      runs,
      run: async () => aside('runs.get', { automationId: id, id: (await runs())[0]!.id }),
      cancel: async () => aside('runs.cancel', { automationId: id, id: (await runs())[0]!.id }),
      stats: async () => (await aside('automations.get', { id })).stats,
      steps: async () => (await kept.get('automation_states', workspaceId, id))?.steps ?? {},
    }
  }
  const once = (fits: (name: string, given: any[]) => boolean, change: () => Promise<unknown>) => {
    const hook: Hook = (name, given) => {
      if (!fits(name, given)) return undefined
      hooks.splice(hooks.indexOf(hook), 1)
      return change()
    }
    hooks.push(hook)
  }
  const tick = async (after: number) => {
    clock.now += after
    await advanceAutomations(store, ports)
  }
  return { kept, store, ports, clock, workspaceId, hooks, once, call, aside, flow, settled, mailed, during, tick }
}

const written = (status: string) => (name: string, [collection, row]: any[]) =>
  name === 'replace' && collection === 'automation_runs' && row.status === status

const mail = (id: string, next: string | null = null) => ({ id, kind: 'send_email', from: SENDER, subject: id, html: '<p>Hello</p>', next })
const pause = { id: 'pause', kind: 'delay', amount: 1, unit: 'days', next: 'second' }
const started = { name: 'cart.started', email: ADA }
const pays = { name: 'order.paid', email: ADA }
const outcomes = (run: { steps: { id: string; outcome: string }[] }) => run.steps.map(({ id, outcome }) => [id, outcome])

describe.each(KINDS)('a run that something else crosses (%s)', (kind) => {
  test('sends nothing when it is cancelled before its first step', async () => {
    const { call, flow, once, settled, mailed } = await worldOf(kind)
    const { runs, run, cancel, stats } = await flow('cart.started', [mail('first', 'pause'), pause, mail('second')])
    once((name, [collection]) => name === 'get' && collection === 'automation_runs', cancel)
    expect(await call('events.send', started)).toMatchObject({ started: 1 })
    await settled()
    expect(mailed).toEqual([])
    expect(await runs()).toMatchObject([{ status: 'canceled' }])
    expect(outcomes(await run())).toEqual([])
    expect(await stats()).toMatchObject({ entered: 1, active: 0, sent: 0 })
  })

  test('tells of the email that was on its way when it was cancelled, and sends no other', async () => {
    const { call, flow, settled, mailed, during } = await worldOf(kind)
    const { run, cancel, stats } = await flow('cart.started', [mail('first', 'pause'), pause, mail('second')])
    during.send = cancel
    await call('events.send', started)
    await settled()
    expect(mailed).toEqual(['first'])
    const told = await run()
    expect(told).toMatchObject({ status: 'canceled' })
    expect(outcomes(told)).toEqual([['first', 'sent']])
    expect(await stats()).toMatchObject({ entered: 1, active: 0, sent: 1 })
  })

  test('tells of it as well when it was the last step', async () => {
    const { call, flow, settled, mailed, during } = await worldOf(kind)
    const { run, cancel } = await flow('cart.started', [mail('only')], { reentry: 'once' })
    during.send = cancel
    await call('events.send', started)
    await settled()
    expect(mailed).toEqual(['only'])
    const told = await run()
    expect(told).toMatchObject({ status: 'canceled' })
    expect(outcomes(told)).toEqual([['only', 'sent']])
  })

  test('has its first email out before the answer when the next event could end it', async () => {
    const { call, flow, settled, mailed } = await worldOf(kind)
    const { run } = await flow('cart.started', [mail('first', 'pause'), pause, mail('second')], { exitOn: ['order.paid'] })
    await call('events.send', started)
    expect(mailed).toEqual(['first'])
    expect(await call('events.send', pays)).toMatchObject({ exited: 1 })
    await settled()
    const told = await run()
    expect(told).toMatchObject({ status: 'exited', reason: 'goal' })
    expect(outcomes(told)).toEqual([['first', 'sent'], ['pause', 'waiting']])
  })

  test('shows nobody at a pause that was called off before it began', async () => {
    const { call, flow, once, settled } = await worldOf(kind)
    const { cancel, steps } = await flow('cart.started', [pause, mail('second')])
    await call('events.send', started)
    once(written('waiting'), cancel)
    await settled()
    expect((await steps()).pause?.here ?? 0).toBe(0)
  })

  test('counts nobody at a pause that began while an event was ending the run', async () => {
    const { call, flow, once, settled } = await worldOf(kind)
    const { run, steps, stats } = await flow('cart.started', [pause, mail('second')], { exitOn: ['order.paid'] })
    const read = Promise.withResolvers<void>()
    once(written('waiting'), () => read.promise)
    once(written('exited'), async () => {
      read.resolve()
      await settled()
    })
    await call('events.send', started)
    expect(await call('events.send', pays)).toMatchObject({ exited: 1 })
    await settled()
    const told = await run()
    expect(told).toMatchObject({ status: 'exited', reason: 'goal' })
    expect(outcomes(told)).toEqual([['pause', 'waiting']])
    expect((await steps()).pause).toMatchObject({ entered: 1, here: 0 })
    expect(await stats()).toMatchObject({ entered: 1, active: 0 })
  })

  test('still tells of an email that left while somebody was cancelling it', async () => {
    const { call, flow, once, settled, mailed } = await worldOf(kind)
    const { id, run, runs, steps } = await flow('cart.started', [mail('first', 'pause'), pause, mail('second')])
    await call('events.send', started)
    once(written('canceled'), settled)
    expect(await call('runs.cancel', { automationId: id, id: (await runs())[0]!.id })).toMatchObject({ status: 'canceled' })
    await settled()
    expect(mailed).toEqual(['first'])
    expect(outcomes(await run())).toEqual([['first', 'sent'], ['pause', 'waiting']])
    expect((await steps()).pause).toMatchObject({ here: 0 })
  })

  test('keeps its whole log when it came to its end while somebody was cancelling it', async () => {
    const { call, aside, clock, flow, once, settled, mailed } = await worldOf(kind)
    const waits = { id: 'paid', kind: 'wait_for_event', event: 'order.paid', yes: 'thanks', no: null }
    const { id, run, runs } = await flow('cart.started', [waits, mail('thanks')], { reentry: 'once' })
    await call('events.send', started)
    await settled()
    once(written('canceled'), () => {
      clock.now += 1_000
      return aside('events.send', pays)
    })
    await call('runs.cancel', { automationId: id, id: (await runs())[0]!.id })
    await settled()
    expect(mailed).toEqual(['thanks'])
    const told = await run()
    expect(told).toMatchObject({ status: 'completed' })
    expect(outcomes(told)).toEqual([['paid', 'yes'], ['thanks', 'sent']])
  })

  test('is waiting for the next call, however many automations one change has started', async () => {
    const { call, flow, settled } = await worldOf(kind)
    const { id: audience } = await call('audiences.create', { name: 'Newsletter' })
    const waits = { id: 'paid', kind: 'wait_for_event', event: 'order.paid', yes: null, no: null }
    for (const event of ['contact.created', 'contact.joined']) {
      for (const place of [1, 2, 3, 4, 5]) await flow(event, [{ ...waits, id: `paid${place}` }], { reentry: 'once' })
    }
    await call('contacts.create', { email: ADA, audienceIds: [audience] })
    expect(await call('events.send', pays)).toMatchObject({ resumed: 10 })
    await settled()
  })

  test('goes on once for two equal events at the same moment', async () => {
    const { call, flow, settled, mailed } = await worldOf(kind)
    const waits = { id: 'paid', kind: 'wait_for_event', event: 'order.paid', yes: 'thanks', no: null }
    const { runs, steps } = await flow('cart.started', [waits, mail('thanks')], { reentry: 'once' })
    await call('events.send', started)
    await settled()
    const answers = await Promise.all([call('events.send', pays), call('events.send', pays)])
    await settled()
    expect(answers.map(({ resumed }) => resumed).toSorted()).toEqual([0, 1])
    expect(mailed).toEqual(['thanks'])
    expect(await runs()).toMatchObject([{ status: 'completed' }])
    expect((await steps()).paid).toMatchObject({ entered: 1, here: 0, done: 1 })
  })

  test('takes one way when the event comes as its time runs out', async () => {
    const { call, aside, flow, once, settled, mailed, tick } = await worldOf(kind)
    const waits = { id: 'paid', kind: 'wait_for_event', event: 'order.paid', amount: 1, unit: 'days', yes: 'thanks', no: 'reminder' }
    const { runs, steps } = await flow('cart.started', [waits, mail('thanks'), mail('reminder')], { reentry: 'once' })
    await call('events.send', started)
    await settled()
    once((name, [collection, row]) => name === 'replace' && collection === 'automation_runs' && row.waitKey === null, () => aside('events.send', pays))
    await tick(DAY + 1)
    expect(mailed).toEqual(['thanks'])
    expect(await runs()).toMatchObject([{ status: 'completed' }])
    expect((await steps()).paid).toMatchObject({ here: 0, done: 1 })
  })
})

describe.each(KINDS)('an automation the database does not answer (%s)', (kind) => {
  test('fails nothing that was saved, and the rest of the change is still heard', async () => {
    const { call, flow, hooks, settled, tick, mailed } = await worldOf(kind)
    const { id: audience } = await call('audiences.create', { name: 'Newsletter' })
    const first = await flow('contact.created', [mail('created', 'known'), { id: 'known', kind: 'update_contact', properties: { known: true }, next: null }])
    const second = await flow('contact.joined', [mail('joined')], { reentry: 'once' })
    const away: Hook = (name, [collection]) =>
      collection === 'automation_runs' && ['replace', 'amend'].includes(name)
        ? Promise.reject(new Error('the database is away'))
        : undefined
    hooks.push(away)
    expect(await call('contacts.create', { email: ADA, audienceIds: [audience] })).toMatchObject({ email: ADA })
    await settled()
    expect(await first.runs()).toMatchObject([{ status: 'running' }])
    expect(await second.runs()).toHaveLength(1)
    hooks.splice(0)
    await tick(6 * 60_000)
    await tick(6 * 60_000)
    expect(await first.runs()).toMatchObject([{ status: 'completed' }])
    expect(await second.runs()).toMatchObject([{ status: 'completed' }])
    expect(mailed.toSorted()).toEqual(['created', 'joined'])
  })

  test('goes on with a run that broke, and ends it as failed when it breaks a fourth time', async () => {
    for (const heals of [true, false]) {
      const { call, flow, hooks, settled, tick, mailed } = await worldOf(kind)
      const { run, runs } = await flow('cart.started', [{ ...pause, next: 'reminder' }, mail('reminder')])
      await call('contacts.create', { email: ADA })
      await call('events.send', started)
      await settled()
      hooks.push((name, [collection]) =>
        name === 'get' && collection === 'contacts'
          ? Promise.reject(new Error('the database is away'))
          : undefined,
      )
      await tick(DAY + 1)
      for (const minutes of [5, 15]) {
        await tick(minutes * 60_000 + 1)
        expect(await runs()).toMatchObject([{ status: 'waiting' }])
      }
      if (heals) hooks.splice(0)
      await tick(60 * 60_000 + 1)
      expect(await run()).toMatchObject(
        heals ? { status: 'completed', reason: null } : { status: 'failed', reason: 'step_failed', detail: DASHBOARD_RUN_CRASHED },
      )
      expect(mailed).toEqual(heals ? ['reminder'] : [])
    }
  })
})

describe.each(KINDS)('a cap on what a person gets (%s)', (kind) => {
  test('counts emails that leave at the same moment, each one', async () => {
    const { call, flow, settled, mailed, kept, workspaceId } = await worldOf(kind)
    const cap = { emails: 4, within: 1, unit: 'days', scope: 'all', action: 'skip' }
    const { stats } = await flow('cart.started', [mail('capped')], { frequencyCap: cap, reentry: 'always' })
    const letter = (place: number) => ({ from: SENDER, to: ADA, subject: `plain${place}`, text: 'Hi' })
    await Promise.all([1, 2, 3, 4].map((place) => call('emails.send', letter(place))))
    await settled()
    expect((await kept.get('automation_sends', workspaceId, ADA))?.sent).toHaveLength(4)
    await call('events.send', started)
    await settled()
    expect(mailed.filter((subject) => subject === 'capped')).toEqual([])
    expect(await stats()).toMatchObject({ entered: 1, sent: 0 })
  })
})

describe('a limit that was raised a moment ago, on a Worker that has kept the old one', () => {
  const twoWorkers = async (usage: Record<string, number>, plan: string = DASHBOARD_FREE_PLAN.id) => {
    const db = sqliteD1()
    const [ours, theirs] = [d1DashboardStore(db), d1DashboardStore(db)]
    const ports = dashboardPorts()
    const workspaceId = await ensureHome(theirs, ports, { id: 'user_test', name: 'Owner', email: 'owner@example.com', image: null })
    const home = (await theirs.get('workspaces', workspaceId, workspaceId))!
    await theirs.put('workspaces', { ...home, plan: { ...home.plan, id: plan }, usage: { ...home.usage, ...usage } })
    await ours.get('workspaces', workspaceId, workspaceId)
    const upgraded = async () => {
      const row = (await theirs.get('workspaces', workspaceId, workspaceId))!
      await theirs.put('workspaces', { ...row, plan: { ...row.plan, id: 'pro' } })
      expect((await ours.recent('workspaces', workspaceId, workspaceId))?.plan.id).toBe(plan)
    }
    return { ours, ports, workspaceId, upgraded }
  }
  const free = planLimitsOf({ plan: DASHBOARD_FREE_PLAN } as never)
  const full = (id: string) => ({ [id]: free[id]! })

  test('lets an email leave, a contact in, a file be kept and a text be written', async () => {
    const monthly = DASHBOARD_LIMIT_IDS.TRANSACTIONAL
    const { ours, ports, workspaceId, upgraded } = await twoWorkers({
      ...full(monthly),
      ...full(DASHBOARD_LIMIT_IDS.CONTACTS),
      ...full(DASHBOARD_LIMIT_IDS.STORAGE),
      [DASHBOARD_TEXT_USAGE]: DASHBOARD_TEXT_MONTH_MAX,
    })
    expect(await takeEmails(ours, ports, workspaceId, monthly, 1)).toBeNull()
    expect(await contactRoomOf(ours, workspaceId)).toMatchObject({ left: false })
    expect(await storageRoomOf(ours, ports.now(), workspaceId)).toBe(0)
    expect(await textLeftNow(ours, ports.now(), workspaceId)).toBe(0)
    await upgraded()
    expect(await contactRoomOf(ours, workspaceId)).toMatchObject({ left: true })
    await upgraded().catch(() => undefined)
    expect(await takeEmails(ours, ports, workspaceId, monthly, 1)).not.toBeNull()
    expect(await storageRoomOf(ours, ports.now(), workspaceId)).toBeGreaterThan(0)
    expect(await textLeftNow(ours, ports.now(), workspaceId)).toBeNull()
  })
})
