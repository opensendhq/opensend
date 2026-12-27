import { describe, expect, test } from 'bun:test'
import { DASHBOARD_LIMIT_IDS, DASHBOARD_ROLE_SCOPES } from '#api/constants/dashboard'
import { memoryFiles } from '#api/lib/dashboard/files'
import { ensureHome } from '#api/lib/dashboard/membership'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import { dashboardMethods } from '#api/lib/dashboard/methods'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import type { DashboardContext, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'

const SECRET = 'a-test-secret-of-thirty-two-characters'
const SENDER = 'Acme <hello@mail.example.com>'
const ADA = 'ada@example.com'
const TRIP_MS = 2
const SEND_MS = 60

const slowed = (store: DashboardStore): DashboardStore =>
  new Proxy(store, {
    get(target, name) {
      const real = Reflect.get(target, name)
      if (typeof real !== 'function') return real
      return async (...given: unknown[]) => {
        await Bun.sleep(TRIP_MS)
        return real.apply(target, given)
      }
    },
  })

const worldOf = async (sending: () => Promise<unknown> = () => Bun.sleep(SEND_MS)) => {
  const kept = memoryDashboardStore()
  const store = slowed(kept)
  const mailed: string[] = []
  const refuses = (address: string) => address.startsWith('refused')
  const answered = (address: string) =>
    refuses(address)
      ? { accepted: false, detail: 'The address was refused.', providerId: null }
      : { accepted: true, detail: '', providerId: `p_${address}` }
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    apiUrl: 'https://api.example.com',
    files: memoryFiles(),
    sign: (value) => signedWith(SECRET, value),
    deliver: async ({ email }) => {
      await sending()
      mailed.push(email.subject)
      return answered(email.to[0]!)
    },
    deliverMany: async (letters) => letters.map(({ email }) => answered(email.to[0]!)),
  }
  const now = Date.now()
  const workspaceId = await ensureHome(kept, ports, { id: 'user_test', name: 'Owner', email: 'owner@example.com', image: null })
  const home = await kept.get('workspaces', workspaceId, workspaceId)
  await kept.put('workspaces', { ...home!, plan: { ...home!.plan, id: 'pro', name: 'Pro' } })
  await kept.put('domains', {
    id: 'dom_mail', workspaceId, createdAt: now, updatedAt: now, name: 'mail.example.com', region: 'us-east-1', status: 'verified', openTracking: true, clickTracking: true, platformDomainId: 'platform_mail', platformRouteId: null, records: [], events: [],
  })
  const later: Promise<unknown>[] = []
  const context: DashboardContext = {
    store,
    ports,
    defer: (work) => void later.push(work),
    actor: {
      kind: 'session', workspaceId, userId: 'user_test', keyId: null, name: 'Owner', email: 'owner@example.com', image: null, role: 'owner', scopes: DASHBOARD_ROLE_SCOPES.owner, domainId: null, mode: 'live',
    },
  }
  const call = async (name: string, input: Record<string, unknown>): Promise<any> => {
    const method = dashboardMethods().find((each) => each.name === name)
    if (!method) throw new Error(`there is no method ${name}`)
    return runDashboardMethod(method, context, input)
  }
  const settled = async () => {
    while (later.length > 0) await Promise.allSettled(later.splice(0))
  }
  const flow = async (event: string, steps: Record<string, unknown>[], settings: Record<string, unknown> = {}) => {
    const { id } = await call('automations.create', { name: 'Flow', trigger: { kind: 'event', event }, steps, settings })
    await call('automations.publish', { id })
    await settled()
    return {
      runs: async () => (await call('runs.list', { automationId: id })).data as { status: string; reason: string | null }[],
      stats: async () => (await call('automations.get', { id })).stats,
    }
  }
  const usage = async () => (await kept.get('workspaces', workspaceId, workspaceId))!.usage[DASHBOARD_LIMIT_IDS.TRANSACTIONAL]
  return { call, settled, flow, mailed, usage }
}

const mail = (id: string, next?: string | null) => ({
  id, kind: 'send_email', from: SENDER, subject: id, html: '<p>Hello</p>', ...(next === undefined ? {} : { next }),
})
const pause = { id: 'pause', kind: 'delay', amount: 1, unit: 'days', next: 'second' }
const paid = { id: 'paid', kind: 'wait_for_event', event: 'order.paid', yes: null, no: null }
const pays = { name: 'order.paid', email: ADA }

describe('the call a program makes right after the answer', () => {
  test('ends the run that a new contact has just started', async () => {
    const { call, flow, settled } = await worldOf()
    const { runs } = await flow('contact.created', [pause, mail('second', null)], { exitOn: ['order.paid'] })
    await call('contacts.create', { email: ADA })
    expect(await call('events.send', pays)).toMatchObject({ exited: 1 })
    await settled()
    expect(await runs()).toMatchObject([{ status: 'exited', reason: 'goal' }])
  })

  test('ends it as well when it begins with an email, which is out by then', async () => {
    const { call, flow, settled, mailed } = await worldOf()
    const { runs, stats } = await flow('cart.started', [mail('first', 'pause'), pause, mail('second', null)], { exitOn: ['order.paid'] })
    expect(await call('events.send', { name: 'cart.started', email: ADA })).toMatchObject({ started: 1 })
    expect(mailed).toEqual(['first'])
    expect(await call('events.send', pays)).toMatchObject({ exited: 1 })
    await settled()
    expect(await runs()).toMatchObject([{ status: 'exited', reason: 'goal' }])
    expect(mailed).toEqual(['first'])
    expect(await stats()).toMatchObject({ entered: 1, active: 0 })
  })

  test('finds the run waiting for it, though an email goes out before the wait', async () => {
    const { call, flow, settled, mailed } = await worldOf()
    const { runs } = await flow('cart.started', [mail('first', 'paid'), paid])
    expect(await call('events.send', { name: 'cart.started', email: ADA })).toMatchObject({ started: 1 })
    expect(mailed).toEqual(['first'])
    expect(await call('events.send', pays)).toMatchObject({ resumed: 1 })
    await settled()
    expect(await runs()).toMatchObject([{ status: 'completed' }])
  })

  test('finds it waiting too when a new contact started it', async () => {
    const { call, flow, settled } = await worldOf()
    const { runs } = await flow('contact.created', [mail('first', 'paid'), paid])
    await call('contacts.create', { email: ADA })
    expect(await call('events.send', pays)).toMatchObject({ resumed: 1 })
    await settled()
    expect(await runs()).toMatchObject([{ status: 'completed' }])
  })

  test('takes a person who said no out of what they had just entered', async () => {
    const { call, flow, settled } = await worldOf()
    const { runs } = await flow('contact.created', [pause, mail('second', null)], { exitOn: ['contact.unsubscribed'], respectUnsubscribes: false })
    await call('contacts.create', { email: ADA })
    await call('contacts.update', { id: ADA, status: 'unsubscribed' })
    await settled()
    expect(await runs()).toMatchObject([{ status: 'exited', reason: 'goal' }])
  })

  test('sends a second receipt for a second order that follows at once', async () => {
    const { call, flow, settled, mailed } = await worldOf()
    const { stats } = await flow('order.paid', [mail('receipt', null)])
    expect(await call('events.send', pays)).toMatchObject({ started: 1 })
    expect(await call('events.send', pays)).toMatchObject({ started: 1 })
    await settled()
    expect(mailed).toEqual(['receipt', 'receipt'])
    expect(await stats()).toMatchObject({ entered: 2, completed: 2, active: 0 })
  })

  test('hears both events of one change, the second in the run the first has started', async () => {
    const { call, flow, settled } = await worldOf()
    const { id: audience } = await call('audiences.create', { name: 'Newsletter' })
    const { runs } = await flow('contact.created', [mail('first', 'joined'), { id: 'joined', kind: 'wait_for_event', event: 'contact.joined', yes: null, no: null }])
    await call('contacts.create', { email: ADA, audienceIds: [audience] })
    await settled()
    expect(await runs()).toMatchObject([{ status: 'completed' }])
  })

  test('finds what the automation wrote on the contact', async () => {
    const { call, flow, settled } = await worldOf()
    await flow('user.signed_up', [mail('first', 'mark'), { id: 'mark', kind: 'update_contact', properties: { welcomed: true }, next: null }])
    await call('contacts.create', { email: ADA })
    await call('events.send', { name: 'user.signed_up', email: ADA })
    expect((await call('contacts.get', { id: ADA })).properties).toEqual({ welcomed: true })
    await settled()
  })

  test('finds the run of an automation that another one has started', async () => {
    const { call, flow, settled } = await worldOf()
    await flow('user.signed_up', [mail('first', 'tell'), { id: 'tell', kind: 'send_event', event: 'trial.started', next: null }])
    const { runs } = await flow('trial.started', [pause, mail('second', null)], { exitOn: ['order.paid'] })
    await call('events.send', { name: 'user.signed_up', email: ADA })
    expect(await call('events.send', pays)).toMatchObject({ exited: 1 })
    await settled()
    expect(await runs()).toMatchObject([{ status: 'exited', reason: 'goal' }])
  })

  test('counts what a person got before it asks whether they may get more', async () => {
    const { call, flow, settled, mailed } = await worldOf()
    const cap = { emails: 1, within: 7, unit: 'days', scope: 'workspace', action: 'skip' }
    await flow('user.signed_up', [mail('welcome', 'pause'), pause, mail('second', null)])
    await flow('cart.started', [mail('cart', 'pause'), pause, mail('second', null)], { frequencyCap: cap })
    await call('events.send', { name: 'user.signed_up', email: ADA })
    await call('events.send', { name: 'cart.started', email: ADA })
    await settled()
    expect(mailed).toEqual(['welcome'])
  })

  test.each([
    ['pauses after them', [mail('first', 'second'), mail('second', 'pause'), { ...pause, next: 'last' }, mail('last', null)], {}],
    ['lets a person in once', [mail('first', 'second'), mail('second', null)], { reentry: 'once' }],
    ['lets a person in as often as it is told', [mail('first', 'second'), mail('second', null)], { reentry: 'always' }],
  ])('does not wait for the emails of an automation that %s', async (_, steps, settings) => {
    const { call, flow, settled, mailed } = await worldOf()
    const { stats } = await flow('user.signed_up', steps, settings)
    expect(await call('events.send', { name: 'user.signed_up', email: ADA })).toMatchObject({ started: 1 })
    expect(mailed).toEqual([])
    await settled()
    expect(mailed).toEqual(['first', 'second'])
    expect(await stats()).toMatchObject({ entered: 1, sent: 2 })
  })

  test('sees who entered, even when the steps after the answer never come to an end', async () => {
    const { call, flow, mailed } = await worldOf(() => new Promise(() => {}))
    const { stats } = await flow('user.signed_up', [mail('first', null)], { reentry: 'once' })
    expect(await call('events.send', { name: 'user.signed_up', email: ADA })).toMatchObject({ started: 1 })
    expect(mailed).toEqual([])
    expect(await stats()).toMatchObject({ entered: 1, active: 1, completed: 0 })
  })

  test('counts no email of a batch that was refused', async () => {
    const { call, usage } = await worldOf()
    const to = (place: number) => `${place < 4 ? 'refused' : 'person'}${place}@example.com`
    const emails = Array.from({ length: 10 }, (_, place) => ({ from: SENDER, to: to(place), subject: 'Hello', text: 'Hi' }))
    const answer = await call('emails.batch', { emails })
    expect(answer.data).toHaveLength(10)
    expect(await usage()).toBe(6)
  })
})
