import { describe, expect, test } from 'bun:test'
import { DASHBOARD_ROLE_SCOPES } from '#api/constants/dashboard'
import { dashboardNoticeMoney } from '#api/constants/dashboard-notices'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { DASHBOARD_SQL } from '#api/constants/dashboard-sql'
import { contactsCreate, contactsRemove } from '#api/lib/dashboard/contacts'
import { domainsCreate, domainsRemove } from '#api/lib/dashboard/domains'
import { tidyOldRows } from '#api/lib/dashboard/housekeeping'
import { membersEdit, membersInspect } from '#api/lib/dashboard/member-notices'
import { membersInvite, membersRemove } from '#api/lib/dashboard/members'
import { openedWorkspace, ownerOf } from '#api/lib/dashboard/membership'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import { sendDueNotices } from '#api/lib/dashboard/notices-due'
import { settleEmails, takeEmails } from '#api/lib/dashboard/plan-usage'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { slotsIn } from '#api/lib/dashboard/slots'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { workspaceCreate } from '#api/lib/dashboard/workspace-create'
import { settleBillingChange } from '#api/lib/dashboard/workspace-orders'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardBillingChange,
  DashboardCheckoutRequest,
  DashboardContext,
  DashboardMemberRow,
  DashboardPlan,
  DashboardPorts,
  DashboardSessionUser,
  DashboardSystemMail,
} from '#api/types/interfaces/dashboard'
import type { DashboardMemberRole } from '#api/types/types/dashboard-sets'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { billingStub } from '#api-test/billing-stub'

const APP = 'https://app.opensend.test'
const START = Date.UTC(2026, 11, 10, 12)
const INVITING = /^You were invited to /
const DAY = 86_400_000
const BILLING_LINK = `${APP}/settings?tab=billing&workspace=`
const USAGE_LINK = `${APP}/settings?tab=usage&workspace=`

const ADA: DashboardSessionUser = { id: 'usr_ada', name: 'Ada Lovelace', email: 'ada@example.com', image: null }
const GRACE: DashboardSessionUser = { id: 'usr_grace', name: 'Grace Hopper', email: 'grace@example.com', image: null }
const LINUS: DashboardSessionUser = { id: 'usr_linus', name: 'Linus', email: 'linus@example.com', image: null }

const PRO: DashboardPlan = { id: 'pro', name: 'Pro', limits: DASHBOARD_PLANS.pro.limits }
const AGREED: DashboardPlan = {
  id: 'agreed',
  name: 'Enterprise',
  limits: { ...DASHBOARD_PLANS.pro.limits, domains: 2, members: 5 },
}

const migration = (name: string): string =>
  readFileSync(join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', name), 'utf8')

const worldOf = (kind: string) => {
  const store = kind === 'd1' ? d1DashboardStore(sqliteD1()) : memoryDashboardStore()
  const clock = { now: START }
  const sent: DashboardSystemMail[] = []
  const checkouts: DashboardCheckoutRequest[] = []
  const billing = billingStub({
    checkout: async (request) => {
      checkouts.push(request)
      return 'https://pay.example.com'
    },
  })
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    appUrl: APP,
    billing,
    mail: async (mail) => {
      if (!INVITING.test(mail.subject)) sent.push(mail)
      return { accepted: true, detail: '' }
    },
  }

  const workspace = async (
    id: string,
    name: string,
    owner: DashboardSessionUser,
    billingEmail: string,
    plan?: DashboardPlan,
  ) => {
    await store.put('workspaces', {
      ...openedWorkspace(ports, owner, { id, name, slug: id, image: null, named: true, plan }),
      billingEmail,
    })
    await store.put('members', ownerOf(ports, owner, id, `mem_${id}_${owner.id}`))
  }

  const teammate = async (workspaceId: string, person: DashboardSessionUser, changes: Partial<DashboardMemberRow>) => {
    await store.put('members', {
      ...ownerOf(ports, person, workspaceId, `mem_${workspaceId}_${person.id}`),
      ...changes,
    })
  }

  const as = (
    workspaceId: string,
    person: DashboardSessionUser | null,
    role: DashboardMemberRole = 'owner',
  ): DashboardContext => ({
    store,
    ports,
    actor: person
      ? {
          kind: 'session',
          workspaceId,
          userId: person.id,
          keyId: null,
          name: person.name,
          email: person.email,
          image: null,
          role,
          scopes: DASHBOARD_ROLE_SCOPES[role],
          domainId: null,
          mode: 'live',
        }
      : {
          kind: 'key',
          workspaceId,
          userId: null,
          keyId: 'key_test',
          name: 'Production',
          email: '',
          image: null,
          role: null,
          scopes: DASHBOARD_ROLE_SCOPES.owner,
          domainId: null,
          mode: 'live',
        },
  })

  const contacts = (workspaceId: string, count: number) =>
    store.adjust('workspaces', workspaceId, workspaceId, {
      at: clock.now,
      add: { 'usage.contacts': count },
    })

  const change = (workspaceId: string, over: Partial<DashboardBillingChange> = {}) =>
    settleBillingChange(store, ports, {
      workspaceId,
      planId: 'pro',
      interval: 'month',
      active: true,
      ended: false,
      renewsAt: clock.now + 30 * DAY,
      ...over,
    })

  const told = async () => {
    await sendDueNotices(store, ports)
    await sendDueNotices(store, ports)
    const batch = sent.splice(0)
    for (const mail of batch) {
      expect(slotsIn(`${mail.subject}\n${mail.text}\n${mail.html ?? ''}`)).toEqual([])
    }
    return batch.toSorted((a, b) => `${a.subject}${a.to}`.localeCompare(`${b.subject}${b.to}`))
  }

  const headlines = async () => (await told()).map((mail) => [mail.to, mail.subject])

  const queued = async (workspaceId: string) =>
    (await store.list('notices', { workspaceId, limit: 100, offset: 0 })).rows

  return { store, ports, clock, sent, checkouts, workspace, teammate, as, contacts, change, told, headlines, queued }
}

for (const kind of ['memory', 'd1']) {
  describe(`the letters about contacts, domains and seats, on the ${kind} store`, () => {
    test('contacts tell the owner and the admins at four fifths and at the limit, once until the count has gone back under', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'billing@example.com')
      await world.teammate('ws_a', GRACE, { role: 'admin' })
      await world.teammate('ws_a', LINUS, { role: 'member' })
      const ada = world.as('ws_a', ADA)
      const add = (email: string) => runDashboardMethod(contactsCreate, ada, { email })

      await world.contacts('ws_a', 398)
      await add('one@example.com')
      expect(await world.told()).toEqual([])
      await add('two@example.com')
      const near = await world.told()
      expect(near.map((mail) => [mail.to, mail.subject])).toEqual([
        ['ada@example.com', 'Acme has 400 of 500 contacts'],
        ['grace@example.com', 'Acme has 400 of 500 contacts'],
      ])
      expect(near[0]!.text).toContain('Acme has 400 contacts. Its Free plan holds 500.')
      expect(near[0]!.text).toContain(
        'At 500, a new contact is refused until some are removed. The Starter plan includes 50,000 contacts.',
      )
      expect(near[0]!.text).toContain(`See usage: ${USAGE_LINK}ws_a`)
      expect(near[0]!.text).toContain('These emails can be turned off on the profile page, under Letters.')

      await add('three@example.com')
      expect(await world.told()).toEqual([])

      await world.contacts('ws_a', 98)
      await add('four@example.com')
      const reached = await world.told()
      expect(reached.map((mail) => [mail.to, mail.subject])).toEqual([
        ['ada@example.com', 'Acme has all 500 contacts its plan holds'],
        ['grace@example.com', 'Acme has all 500 contacts its plan holds'],
      ])
      expect(reached[0]!.text).toContain('Acme has 500 contacts, all that its Free plan holds.')
      expect(reached[0]!.text).toContain(
        'A new contact is refused until some are removed. The Starter plan includes 50,000 contacts.',
      )
      expect(reached[0]!.text).not.toContain('turned off')

      await expect(add('five@example.com')).rejects.toMatchObject({ code: 'contact_limit' })
      expect(await world.told()).toEqual([])

      await runDashboardMethod(contactsRemove, ada, { id: 'four@example.com' })
      await add('six@example.com')
      expect(await world.told()).toEqual([])

      world.clock.now += DAY
      await runDashboardMethod(contactsRemove, ada, { id: 'six@example.com' })
      await add('seven@example.com')
      expect(await world.headlines()).toEqual([
        ['ada@example.com', 'Acme has all 500 contacts its plan holds'],
        ['grace@example.com', 'Acme has all 500 contacts its plan holds'],
      ])
    })

    test('the one domain of the free plan sends nothing, taken or refused', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      const add = (name: string) => runDashboardMethod(domainsCreate, world.as('ws_a', ADA), { name })
      await add('one.example.com')
      await expect(add('two.example.com')).rejects.toMatchObject({ code: 'domain_limit' })
      expect(await world.told()).toEqual([])
    })

    test('the last domain the plan includes tells the owner and the admins, and a refused one sends nothing', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com', AGREED)
      await world.teammate('ws_a', GRACE, { role: 'admin' })
      const ada = world.as('ws_a', ADA)
      const add = (name: string) => runDashboardMethod(domainsCreate, ada, { name })

      await add('one.example.com')
      expect(await world.told()).toEqual([])
      const second = await add('two.example.com')
      const reached = await world.told()
      expect(reached.map((mail) => [mail.to, mail.subject])).toEqual([
        ['ada@example.com', 'Acme has all 2 domains its plan includes'],
        ['grace@example.com', 'Acme has all 2 domains its plan includes'],
      ])
      expect(reached[0]!.text).toContain('Acme now has 2 domains, all that its Enterprise plan includes.')
      expect(reached[0]!.text).toContain('Adding another domain is refused until one is removed.')
      expect(reached[0]!.text).not.toContain('plan includes unlimited')

      await expect(add('three.example.com')).rejects.toMatchObject({ code: 'domain_limit' })
      expect(await world.told()).toEqual([])

      await runDashboardMethod(domainsRemove, ada, { id: second.id })
      await add('four.example.com')
      expect(await world.told()).toEqual([])
    })

    test('the last seat taken by an invitation tells the owner and the admins, and a refused invitation sends nothing', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com', AGREED)
      await world.teammate('ws_a', GRACE, { role: 'admin' })
      const ada = world.as('ws_a', ADA)
      const invite = (email: string) => runDashboardMethod(membersInvite, ada, { email })

      await invite('one@example.com')
      await invite('two@example.com')
      expect(await world.told()).toEqual([])
      await invite('three@example.com')
      const taken = await world.told()
      expect(taken.map((mail) => [mail.to, mail.subject])).toEqual([
        ['ada@example.com', 'Every seat of Acme is taken'],
        ['grace@example.com', 'Every seat of Acme is taken'],
      ])
      expect(taken[0]!.text).toContain(
        'All 5 seats that the Enterprise plan of Acme includes are taken, by its people and its open invitations.',
      )
      expect(taken[0]!.text).toContain(
        'Inviting someone else is refused until a seat is free: remove someone, or withdraw an invitation.',
      )

      await expect(invite('four@example.com')).rejects.toMatchObject({ code: 'member_limit' })
      expect(await world.told()).toEqual([])
      const invited = await world.store.list('members', { workspaceId: 'ws_a', limit: 10, offset: 0 })
      expect(invited.rows.find((row) => row.email === 'one@example.com')?.notices).toEqual({ usage: true, billing: true })
    })

    test('a plan with no cap on contacts sends nothing about them', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com', {
        id: 'max',
        name: 'Max',
        limits: DASHBOARD_PLANS.max.limits,
      })
      await world.contacts('ws_a', 50_000)
      await runDashboardMethod(contactsCreate, world.as('ws_a', ADA), { email: 'one@example.com' })
      expect(await world.told()).toEqual([])
    })
  })

  describe(`a withdrawn invitation, on the ${kind} store`, () => {
    test('tells the invited address who withdrew it, and nothing is sent for one that expired or a member who is removed', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com', PRO)
      await world.teammate('ws_a', GRACE, { role: 'member' })
      const ada = world.as('ws_a', ADA)

      const joan = await runDashboardMethod(membersInvite, ada, { email: 'joan@example.com' })
      await runDashboardMethod(membersRemove, ada, { id: joan.id })
      const withdrawn = await world.told()
      expect(withdrawn.map((mail) => [mail.to, mail.subject])).toEqual([
        ['joan@example.com', 'Your invitation to Acme was withdrawn'],
      ])
      expect(withdrawn[0]!.text).toContain(
        'The invitation to join Acme was withdrawn by Ada Lovelace, so it no longer lets you in.',
      )
      expect(withdrawn[0]!.text).toContain('Nothing else changed, and there is nothing you need to do.')
      expect(withdrawn[0]!.text).toContain('If you think it was a mistake, ask Ada Lovelace to invite you again.')

      const old = await runDashboardMethod(membersInvite, ada, { email: 'old@example.com' })
      world.clock.now += 8 * DAY
      await runDashboardMethod(membersRemove, ada, { id: old.id })
      expect(await world.told()).toEqual([])

      await runDashboardMethod(membersRemove, ada, { id: `mem_ws_a_${GRACE.id}` })
      expect(await world.told()).toEqual([])

      const kit = await runDashboardMethod(membersInvite, ada, { email: 'kit@example.com' })
      await runDashboardMethod(membersRemove, world.as('ws_a', null), { id: kit.id })
      const byKey = await world.told()
      expect(byKey.map((mail) => mail.to)).toEqual(['kit@example.com'])
      expect(byKey[0]!.text).toContain('was withdrawn by the team of Acme')
    })
  })

  describe(`the letter ahead of a yearly renewal, on the ${kind} store`, () => {
    test('comes seven days before, once, to the owner and the billing address, with the price the plan table holds', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'billing@example.com')
      const renews = START + 365 * DAY
      await world.change('ws_a', { interval: 'year', renewsAt: renews })
      await world.told()

      world.clock.now = renews - 7 * DAY - 1
      expect(await world.told()).toEqual([])
      world.clock.now = renews - 7 * DAY
      await Promise.all([sendDueNotices(world.store, world.ports), sendDueNotices(world.store, world.ports)])
      const reminded = await world.told()
      expect(reminded.map((mail) => [mail.to, mail.subject])).toEqual([
        ['ada@example.com', 'The Pro plan of Acme renews on 10 December 2027'],
        ['billing@example.com', 'The Pro plan of Acme renews on 10 December 2027'],
      ])
      expect(reminded[0]!.text).toContain(
        'The Pro plan of Acme, paid by the year, renews by itself on 10 December 2027.',
      )
      expect(reminded[0]!.text).toContain(
        `A year of Pro costs ${dashboardNoticeMoney(DASHBOARD_PLANS.pro.yearlyPriceCents)} before tax, and the payment is taken that day.`,
      )
      expect(reminded[0]!.text).toContain('These emails can be turned off on the profile page, under Letters.')
      expect(reminded[1]!.text).toContain(
        'This address is the billing email of Acme. Its owner or an admin can change that on the Billing page.',
      )
      expect(reminded[1]!.text).not.toContain('turned off')
      expect(reminded[0]!.text).toContain(`Open billing: ${BILLING_LINK}ws_a`)
      expect(await world.told()).toEqual([])

      const reminder = (await world.queued('ws_a')).find((row) => row.to === '')
      expect(reminder).toMatchObject({ kind: 'renewal_ahead', dueAt: null, createdAt: renews - 7 * DAY })
      await world.store.put('notices', { ...reminder!, dueAt: world.clock.now })
      expect(await world.told()).toEqual([])
    })

    test('a monthly plan gets none, and a yearly plan that was cancelled hears that it ends instead', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      await world.workspace('ws_b', 'Beta', GRACE, 'grace@example.com')
      await world.change('ws_a', { interval: 'month', renewsAt: START + 30 * DAY })
      expect((await world.queued('ws_a')).filter((row) => row.kind === 'renewal_ahead')).toEqual([])

      const renews = START + 365 * DAY
      await world.change('ws_b', { interval: 'year', renewsAt: renews })
      await world.change('ws_b', { interval: 'year', renewsAt: renews, cancelsAt: renews })
      await world.told()
      world.clock.now = renews - 7 * DAY
      expect(await world.headlines()).toEqual([['grace@example.com', 'The Pro plan of Beta ends in a week']])
      world.clock.now = renews - DAY
      expect(await world.told()).toEqual([])
    })

    test('follows the renewal date when it moves, and says what the new plan costs', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      const first = START + 365 * DAY
      const moved = first + 30 * DAY
      await world.change('ws_a', { interval: 'year', renewsAt: first })
      await world.change('ws_a', { planId: 'max', interval: 'year', renewsAt: moved })
      await world.told()

      world.clock.now = first - 7 * DAY
      expect(await world.told()).toEqual([])
      world.clock.now = moved - 7 * DAY
      const reminded = await world.told()
      expect(reminded.map((mail) => mail.subject)).toEqual(['The Max plan of Acme renews on 9 January 2028'])
      expect(reminded[0]!.text).toContain(
        `A year of Max costs ${dashboardNoticeMoney(DASHBOARD_PLANS.max.yearlyPriceCents)}`,
      )
    })

    test('names the smaller plan that starts that day, with what it costs, by the year or by the month', async () => {
      const renews = START + 365 * DAY
      for (const [interval, words, cents] of [
        ['year', 'A year of Starter costs', DASHBOARD_PLANS.starter.yearlyPriceCents],
        ['month', 'A month of Starter costs', DASHBOARD_PLANS.starter.priceCents],
      ] as const) {
        const world = worldOf(kind)
        await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
        await world.change('ws_a', { planId: 'max', interval: 'year', renewsAt: renews })
        await world.change('ws_a', {
          planId: 'max',
          interval: 'year',
          renewsAt: renews,
          next: { planId: 'starter', interval, startsAt: renews },
        })
        const [started, planned, ...rest] = await world.told()
        expect([started!.subject, planned!.subject, rest]).toEqual([
          'Acme is on the Max plan',
          'The Max plan of Acme changes to Starter on 10 December 2027',
          [],
        ])
        expect(planned!.text).toContain('The Max plan of Acme changes to Starter on 10 December 2027. Nothing changes before then.')
        expect(planned!.text).toContain(`${words} ${dashboardNoticeMoney(cents)} before tax, and the payment is taken that day.`)

        world.clock.now = renews - 7 * DAY
        const [reminder, ...others] = await world.told()
        expect(others).toEqual([])
        expect(reminder!.subject).toBe('The Max plan of Acme changes to Starter on 10 December 2027')
        expect(reminder!.text).toContain('Your plan changes to Starter in a week')
        expect(reminder!.text).toContain(
          'The Max plan of Acme, paid by the year, changes to Starter by itself on 10 December 2027.',
        )
        expect(reminder!.text).toContain(`${words} ${dashboardNoticeMoney(cents)} before tax, and the payment is taken that day.`)

        world.clock.now = renews
        await world.change('ws_a', { planId: 'starter', interval, renewsAt: renews + 30 * DAY })
        expect(await world.headlines()).toEqual([['ada@example.com', 'Acme is now on the Starter plan']])
        expect((await world.store.get('workspaces', 'ws_a', 'ws_a'))?.plan.next).toBeUndefined()
      }
    })
  })

  describe(`the letters about usage while a payment is open, on the ${kind} store`, () => {
    const used = async (world: ReturnType<typeof worldOf>, limit: number, count: number) => {
      await world.store.adjust('workspaces', 'ws_a', 'ws_a', {
        at: world.clock.now,
        set: { 'usage.transactional': limit - count },
      })
      const taking = await takeEmails(world.store, world.ports, 'ws_a', 'transactional', count)
      await settleEmails(world.store, world.ports, taking!, count)
    }

    test('a plan on hold names the invoice that brings it back, and no plan to buy', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      await world.change('ws_a')
      await world.change('ws_a', { active: false, overdue: true })
      await world.told()
      await used(world, DASHBOARD_PLANS.free.limits.transactional!, 1)
      const [letter, ...others] = await world.told()
      expect(others).toEqual([])
      expect(letter!.text).toContain(' The Pro plan is on hold and comes back once its open invoice is paid.')
      expect(letter!.text).not.toMatch(/plan includes \d/)
    })

    test('unpaid extra emails name the invoice after which sending goes on', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      await world.change('ws_a', { interval: 'year', renewsAt: START + 365 * DAY, owes: true })
      await world.told()
      await used(world, DASHBOARD_PLANS.pro.limits.transactional!, 1)
      const [letter, ...others] = await world.told()
      expect(others).toEqual([])
      expect(letter!.text).toContain('Sending them has stopped')
      expect(letter!.text).toContain(' Once the open invoice for extra emails is paid, sending goes on past the limit.')
      expect(letter!.text).not.toMatch(/plan includes \d/)
    })
  })

  describe(`turning letters off, on the ${kind} store`, () => {
    test('a person turns the updates about the plan off for one workspace, and what needs them still comes', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      await world.workspace('ws_b', 'Beta', ADA, 'ada@example.com')
      await world.workspace('ws_c', 'Gamma', ADA, 'books@example.com')
      const ada = world.as('ws_a', ADA)

      expect(await runDashboardMethod(membersInspect, ada, {})).toEqual({
        object: 'member_notices',
        workspaceId: 'ws_a',
        usage: true,
        billing: true,
      })
      expect(await runDashboardMethod(membersEdit, ada, { billing: false })).toEqual({
        object: 'member_notices',
        workspaceId: 'ws_a',
        usage: true,
        billing: false,
      })
      expect(await runDashboardMethod(membersInspect, ada, {})).toMatchObject({ usage: true, billing: false })
      expect(await runDashboardMethod(membersInspect, world.as('ws_b', ADA), {})).toMatchObject({ billing: true })
      await runDashboardMethod(membersEdit, world.as('ws_c', ADA), { billing: false })

      await world.change('ws_a')
      await world.change('ws_b')
      await world.change('ws_c')
      expect(await world.headlines()).toEqual([
        ['ada@example.com', 'Beta is on the Pro plan'],
        ['books@example.com', 'Gamma is on the Pro plan'],
      ])

      await world.change('ws_a', { active: false, overdue: true })
      expect(await world.headlines()).toEqual([['ada@example.com', 'The payment for Acme did not go through']])
      await world.change('ws_a')
      expect(await world.told()).toEqual([])

      await runDashboardMethod(membersEdit, ada, { billing: true })
      await world.change('ws_a', { planId: 'max' })
      expect(await world.headlines()).toEqual([['ada@example.com', 'Acme is now on the Max plan']])
    })

    test('the usage switch quiets the letters about a limit that is close, and not the ones about a limit reached', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      await world.teammate('ws_a', GRACE, { role: 'admin' })
      await runDashboardMethod(membersEdit, world.as('ws_a', GRACE, 'admin'), { usage: false })

      const sent = async (count: number) => {
        const taking = await takeEmails(world.store, world.ports, 'ws_a', 'transactional', count)
        await settleEmails(world.store, world.ports, taking!, count)
      }
      await sent(80)
      expect(await world.headlines()).toEqual([
        ['ada@example.com', 'Acme has used 80 of 100 emails from your app this month'],
      ])
      await sent(20)
      expect((await world.told()).map((mail) => mail.to)).toEqual(['ada@example.com', 'grace@example.com'])

      await world.contacts('ws_a', 399)
      await runDashboardMethod(contactsCreate, world.as('ws_a', ADA), { email: 'one@example.com' })
      expect(await world.headlines()).toEqual([['ada@example.com', 'Acme has 400 of 500 contacts']])
    })

    test('a letter that was queued before a deploy still says where they are turned off', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      await world.change('ws_a', { interval: 'year', renewsAt: START + 365 * DAY })
      await world.told()
      world.clock.now = START + 358 * DAY
      await sendDueNotices(world.store, { ...world.ports, mail: async () => ({ accepted: false, detail: '' }) })
      const queued = (await world.queued('ws_a')).find((row) => row.to === ADA.email && row.dueAt !== null)!
      const { letters, ...older } = queued.values
      expect(letters).toContain('turned off on the profile page')
      await world.store.put('notices', { ...queued, values: older, dueAt: world.clock.now })
      const [letter] = await world.told()
      expect(letter!.text).toContain('These emails can be turned off on the profile page, under Letters.')
    })

    test('an API key has no letters, so it can neither read nor change them', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      const key = world.as('ws_a', null)
      await expect(runDashboardMethod(membersInspect, key, {})).rejects.toMatchObject({ kind: 'forbidden' })
      await expect(runDashboardMethod(membersEdit, key, { usage: false })).rejects.toMatchObject({ kind: 'forbidden' })
    })
  })

  describe(`orders for another workspace, on the ${kind} store`, () => {
    test('an order that is never paid is removed after seven days, and asking again starts the seven days anew', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_home', 'Home', ADA, 'ada@example.com')
      const home = world.as('ws_home', ADA)
      const asked = await runDashboardMethod(workspaceCreate, home, { name: 'Side Project', planId: 'pro' })
      expect(world.checkouts[0]?.order).toEqual({
        userId: ADA.id,
        memberId: expect.stringMatching(/^mem_/),
        name: 'Side Project',
      })

      world.clock.now = START + 6 * DAY
      const again = await runDashboardMethod(workspaceCreate, home, { name: 'Side Project', planId: 'max' })
      expect(again.id).toBe(asked.id)
      expect(world.checkouts[1]?.order).toEqual(world.checkouts[0]?.order)
      await tidyOldRows(world.store, START + 8 * DAY)
      expect(await world.store.get('workspace_orders', asked.id, asked.id)).toMatchObject({ planId: 'max' })
      await tidyOldRows(world.store, START + 14 * DAY)
      expect(await world.store.get('workspace_orders', asked.id, asked.id)).toBeNull()

      const fresh = await runDashboardMethod(workspaceCreate, home, { name: 'Side Project', planId: 'pro' })
      expect(fresh.id).not.toBe(asked.id)
    })

    test('a payment that comes after its order was removed still makes the workspace, from what the payment carries', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_home', 'Home', ADA, 'ada@example.com')
      const asked = await runDashboardMethod(workspaceCreate, world.as('ws_home', ADA), {
        name: 'Side Project',
        planId: 'pro',
      })
      const order = world.checkouts[0]!.order!
      world.clock.now = START + 8 * DAY
      await tidyOldRows(world.store, world.clock.now)
      expect(await world.store.get('workspace_orders', asked.id, asked.id)).toBeNull()

      expect(await world.change(asked.id)).toBe(false)
      expect(await world.change(asked.id, { order })).toBe(true)
      const made = await world.store.get('workspaces', asked.id, asked.id)
      expect(made).toMatchObject({ name: 'Side Project', image: null, plan: { id: 'pro' } })
      expect(await world.store.get('members', asked.id, order.memberId)).toMatchObject({
        userId: ADA.id,
        email: ADA.email,
        role: 'owner',
        notices: { usage: true, billing: true },
      })
      expect(await world.headlines()).toEqual([['ada@example.com', 'Your new workspace Side Project is ready']])

      expect(await world.change(asked.id, { order })).toBe(true)
      expect(await world.told()).toEqual([])
      expect((await world.store.list('members', { workspaceId: asked.id, limit: 10, offset: 0 })).total).toBe(1)
    })

    test('a late payment for a person who has no account left makes nothing', async () => {
      const world = worldOf(kind)
      expect(
        await world.change('ws_gone', { order: { userId: 'usr_gone', memberId: 'mem_gone', name: 'Gone' } }),
      ).toBe(false)
      expect(await world.store.get('workspaces', 'ws_gone', 'ws_gone')).toBeNull()
    })
  })
}

describe('migration 0045', () => {
  test('turns both switches on for every member that has none, keeps a switch already set, and lets the tidying of orders use the index by age', () => {
    const db = sqliteD1()
    const row = (id: string, data: Record<string, unknown>) =>
      db.raw
        .query(
          "INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES ('members', 'ws_a', ?, 1, 1, '', ?)",
        )
        .run(id, JSON.stringify({ id, workspaceId: 'ws_a', email: `${id}@example.com`, ...data }))
    row('mem_old', {})
    row('mem_set', { notices: { usage: false, billing: true } })
    db.raw.exec(migration('0045_member_notices.sql'))
    const notices = db.raw
      .query("SELECT id, json_extract(data, '$.notices') AS notices FROM dashboard_rows WHERE collection = 'members' ORDER BY id")
      .all() as { id: string; notices: string }[]
    expect(notices.map((entry) => [entry.id, JSON.parse(entry.notices)])).toEqual([
      ['mem_old', { usage: true, billing: true }],
      ['mem_set', { usage: false, billing: true }],
    ])

    const inner = DASHBOARD_SQL.REMOVE_OLD.slice(
      DASHBOARD_SQL.REMOVE_OLD.indexOf('SELECT rowid'),
      DASHBOARD_SQL.REMOVE_OLD.lastIndexOf(')'),
    )
    expect(inner).toContain("'workspace_orders'")
    const plan = sqliteD1().raw.query(`EXPLAIN QUERY PLAN ${inner}`).all('workspace_orders', 5, 10) as { detail: string }[]
    expect(plan.map((step) => step.detail).join(' ')).toContain('dashboard_rows_age')
  })
})
