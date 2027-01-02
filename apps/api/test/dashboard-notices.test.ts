import { describe, expect, test } from 'bun:test'
import {
  DASHBOARD_NOTICE_KINDS,
  DASHBOARD_NOTICE_LETTER_SAMPLES,
  DASHBOARD_NOTICE_LETTERS,
  DASHBOARD_NOTICE_TAB_PARAM,
  DASHBOARD_NOTICE_TABS,
  DASHBOARD_NOTICE_VIEW_PARAM,
  DASHBOARD_NOTICE_VIEWS,
} from '#api/constants/dashboard-notices'
import { valuesOf } from '#api/constants/sets'
import { tidyOldRows } from '#api/lib/dashboard/housekeeping'
import { openedWorkspace, ownerOf } from '#api/lib/dashboard/membership'
import { sendDueNotices } from '#api/lib/dashboard/notices-due'
import { countEmails, settleEmails, takeEmails } from '#api/lib/dashboard/plan-usage'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { slotsIn } from '#api/lib/dashboard/slots'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { settleBillingChange } from '#api/lib/dashboard/workspace-orders'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardBillingChange,
  DashboardMemberRow,
  DashboardPlan,
  DashboardPorts,
  DashboardSessionUser,
  DashboardSystemMail,
} from '#api/types/interfaces/dashboard'
import type { DashboardLimitId } from '#api/types/types/dashboard'
import type { DashboardPlanId } from '#api/types/types/dashboard-sets'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { billingStub } from '#api-test/billing-stub'
import { whileItStops } from '#api-test/plan-that-stops'

const APP = 'https://app.opensend.test'
const START = Date.UTC(2026, 11, 10, 12)
const DAY = 86_400_000
const MINUTE = 60_000
const BILLING_LINK = `${APP}/settings?tab=billing&workspace=`
const USAGE_LINK = `${APP}/settings?tab=usage&workspace=`

const ADA: DashboardSessionUser = { id: 'usr_ada', name: 'Ada Lovelace', email: 'ada@example.com', image: null }
const GRACE: DashboardSessionUser = { id: 'usr_grace', name: 'Grace Hopper', email: 'grace@example.com', image: null }
const LINUS: DashboardSessionUser = { id: 'usr_linus', name: 'Linus', email: 'linus@example.com', image: null }
const IDA: DashboardSessionUser = { id: 'usr_ida', name: 'Ida', email: 'ida@example.com', image: null }

const worldOf = (kind: string) => {
  const store = kind === 'd1' ? d1DashboardStore(sqliteD1()) : memoryDashboardStore()
  const clock = { now: START }
  const state = { accepts: true }
  const sent: DashboardSystemMail[] = []
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    appUrl: APP,
    billing: billingStub(),
    mail: async (mail) => {
      if (state.accepts) sent.push(mail)
      return { accepted: state.accepts, detail: '' }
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

  const teammate = async (
    workspaceId: string,
    person: DashboardSessionUser,
    changes: Partial<DashboardMemberRow>,
  ) => {
    await store.put('members', {
      ...ownerOf(ports, person, workspaceId, `mem_${workspaceId}_${person.id}`),
      ...changes,
    })
  }

  const change = (workspaceId: string, over: Partial<DashboardBillingChange> = {}) =>
    settleBillingChange(store, ports, {
      workspaceId,
      planId: 'pro',
      interval: 'month',
      active: true,
      ended: false,
      renewsAt: clock.now + 30 * DAY,
      subscriptionId: `sub_${workspaceId}`,
      customerId: `cus_${workspaceId}`,
      ...over,
    })

  const told = async () => {
    await sendDueNotices(store, ports)
    const batch = sent.splice(0)
    for (const mail of batch) {
      expect(slotsIn(`${mail.subject}\n${mail.text}\n${mail.html ?? ''}`)).toEqual([])
    }
    return batch.toSorted((a, b) => `${a.subject}${a.to}`.localeCompare(`${b.subject}${b.to}`))
  }

  const queued = async (workspaceId: string) =>
    (await store.list('notices', { workspaceId, limit: 100, offset: 0 })).rows

  const letters = async (workspaceId: string) => (await queued(workspaceId)).filter(({ to }) => to !== '')

  return { store, ports, clock, state, sent, workspace, teammate, change, told, queued, letters }
}

const sentFrom = async (
  world: ReturnType<typeof worldOf>,
  limitId: DashboardLimitId,
  count: number,
): Promise<boolean> => {
  const taking = await takeEmails(world.store, world.ports, 'ws_a', limitId, count)
  if (taking) await settleEmails(world.store, world.ports, taking, count)
  return taking !== null
}

for (const kind of ['memory', 'd1']) {
  describe(`emails about a plan and its limits, on the ${kind} store`, () => {
    test('a first payment, a change of plan and a renewal each tell the owner and the billing address, once', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'billing@example.com')

      await world.change('ws_a')
      const started = await world.told()
      expect(started.map((mail) => mail.to)).toEqual(['ada@example.com', 'billing@example.com'])
      expect(started[0]!.subject).toBe('Acme is on the Pro plan')
      expect(started[0]!.text).toContain('Acme is now on the Pro plan, paid by the month.')
      expect(started[0]!.text).toContain('It is paid until 9 January 2027 and renews by itself then.')
      expect(started[0]!.text).toContain(`Open billing: ${BILLING_LINK}ws_a`)
      expect(started[0]!.html).toContain('Acme is now on the Pro plan')

      await world.change('ws_a')
      await Promise.all([world.change('ws_a'), world.change('ws_a')])
      expect(await world.told()).toEqual([])

      await world.change('ws_a', { planId: 'max', interval: 'year', renewsAt: world.clock.now + 365 * DAY })
      const changed = await world.told()
      expect(changed.map((mail) => mail.subject)).toEqual([
        'Acme is now on the Max plan',
        'Acme is now on the Max plan',
      ])
      expect(changed[0]!.text).toContain('paid by the year')

      world.clock.now += 365 * DAY
      await world.change('ws_a', { planId: 'max', interval: 'year', renewsAt: world.clock.now + 365 * DAY })
      const renewed = await world.told()
      expect(renewed.map((mail) => mail.subject)).toEqual([
        'The Max plan of Acme renewed',
        'The Max plan of Acme renewed',
      ])
      expect(renewed[0]!.text).toContain('It is now paid until 9 December 2028.')
    })

    test('two events that say the same thing at once send one email', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      await Promise.all([world.change('ws_a'), world.change('ws_a'), world.change('ws_a')])
      expect((await world.told()).map((mail) => mail.to)).toEqual(['ada@example.com'])
    })

    test('a cancellation says when the plan ends and what happens then, and undoing it says so too', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      await world.change('ws_a')
      await world.told()

      const cancelsAt = START + 30 * DAY
      await world.change('ws_a', { cancelsAt })
      const cancelled = await world.told()
      expect(cancelled.map((mail) => mail.subject)).toEqual(['The Pro plan of Acme ends on 9 January 2027'])
      expect(cancelled[0]!.text).toContain('On that day the workspace goes back to the free plan.')
      expect(cancelled[0]!.text).toContain('Teammates and open invitations are removed then too')
      expect((await world.store.get('workspaces', 'ws_a', 'ws_a'))?.plan).toMatchObject({ id: 'pro', cancelsAt: START + 30 * DAY })

      await world.change('ws_a', { cancelsAt })
      await world.change('ws_a')
      expect(await world.told()).toEqual([])
      expect((await world.store.get('workspaces', 'ws_a', 'ws_a'))?.plan.cancelsAt).toBe(START + 30 * DAY)

      await world.change('ws_a', { cancelsAt: null })
      const kept = await world.told()
      expect(kept.map((mail) => mail.subject)).toEqual(['The Pro plan of Acme continues'])
      expect(kept[0]!.text).toContain('It renews on 9 January 2027.')
      expect((await world.store.get('workspaces', 'ws_a', 'ws_a'))?.plan.cancelsAt).toBeUndefined()
    })

    test('a cancellation that gives way to a smaller plan says when that one starts', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      const renewsAt = START + 30 * DAY
      await world.change('ws_a', { renewsAt })
      await world.change('ws_a', { renewsAt, cancelsAt: renewsAt })
      await world.told()
      await world.change('ws_a', { renewsAt, cancelsAt: null, next: { planId: 'starter', interval: 'month', startsAt: renewsAt } })
      const [kept] = await world.told()
      expect(kept!.subject).toBe('The Pro plan of Acme continues')
      expect(kept!.text).toContain('It changes to Starter on 9 January 2027.')
    })

    test('a change that starts before it is paid says that the payment follows, and a new period says nothing of limits', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      await world.change('ws_a', { renewsAt: START })
      await world.told()
      await world.change('ws_a', { planId: 'starter', renewsAt: START })
      const [smaller] = await world.told()
      expect(smaller!.subject).toBe('Acme is now on the Starter plan')
      expect(smaller!.text).toContain('The payment for its first period is taken in the next few hours. The limits of the new plan hold from now on.')
      expect(smaller!.text).not.toContain('paid until')
      const renewsAt = START + 365 * DAY
      await world.change('ws_a', { planId: 'starter', interval: 'year', renewsAt })
      const [yearly] = await world.told()
      expect(yearly!.text).toContain('Acme is now on the Starter plan, paid by the year.')
      expect(yearly!.text).toContain('It is paid until 10 December 2027.')
      expect(yearly!.text).not.toContain('limits of the new plan')
    })

    test('a payment that fails says the plan is on hold and keeps the team, and the payment that arrives says so', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      await world.teammate('ws_a', GRACE, { role: 'admin' })
      await world.change('ws_a')
      await world.told()

      await world.change('ws_a', { active: false, overdue: true })
      const failed = await world.told()
      expect(failed.map((mail) => [mail.to, mail.subject])).toEqual([
        ['ada@example.com', 'The payment for Acme did not go through'],
      ])
      expect(failed[0]!.text).toContain('The payment for the Pro plan of Acme could not be taken')
      expect(failed[0]!.text).toContain('the workspace has the limits of the free plan. Your teammates keep their place.')
      expect((await world.store.get('workspaces', 'ws_a', 'ws_a'))?.plan).toMatchObject({ id: 'free', held: 'pro' })
      expect((await world.store.list('members', { workspaceId: 'ws_a', limit: 10, offset: 0 })).total).toBe(2)

      await world.change('ws_a', { active: false, overdue: true })
      expect(await world.told()).toEqual([])

      await world.change('ws_a')
      const recovered = await world.told()
      expect(recovered.map((mail) => mail.subject)).toEqual(['Acme is back on the Pro plan'])
      expect((await world.store.get('workspaces', 'ws_a', 'ws_a'))?.plan.held).toBeUndefined()

      await world.change('ws_a', { active: false })
      expect(await world.told()).toEqual([])
      expect((await world.store.get('workspaces', 'ws_a', 'ws_a'))?.plan.held).toBe('pro')
    })

    test('the end of a plan tells the owner, and each teammate who was removed, and nobody twice', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'billing@example.com')
      await world.teammate('ws_a', GRACE, { role: 'admin' })
      await world.teammate('ws_a', LINUS, { role: 'member' })
      await world.teammate('ws_a', IDA, { role: 'member', status: 'invited', userId: null, invitedAt: START })
      await world.change('ws_a')
      await world.told()

      await world.change('ws_a', { active: false, ended: true })
      const ended = await world.told()
      expect(ended.map((mail) => [mail.to, mail.subject])).toEqual([
        ['ada@example.com', 'The Pro plan of Acme has ended'],
        ['billing@example.com', 'The Pro plan of Acme has ended'],
        ['grace@example.com', 'You no longer have access to Acme'],
        ['linus@example.com', 'You no longer have access to Acme'],
      ])
      expect(ended[0]!.text).toContain('The workspace is back on the free plan, with its limits.')
      expect(ended[0]!.text).toContain('Its 2 teammates were removed and told so, and open invitations were withdrawn.')
      expect(ended[0]!.text).toContain('It was ended before the time you paid for was over.')
      expect(ended[0]!.text).toContain(`Open billing: ${BILLING_LINK}ws_a`)
      expect(ended[2]!.text).toContain('If it gets a plan again, Ada Lovelace can invite you back.')
      expect(ended[2]!.text).not.toContain('Open billing')
      expect((await world.store.list('members', { workspaceId: 'ws_a', limit: 10, offset: 0 })).total).toBe(1)

      await world.change('ws_a', { active: false, ended: true })
      expect(await world.told()).toEqual([])
    })

    test('a plan that ends after a payment failed still says it ended', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      await world.teammate('ws_a', GRACE, { role: 'admin' })
      await world.change('ws_a')
      await world.change('ws_a', { active: false, overdue: true })
      await world.told()
      world.clock.now += 3 * DAY
      await world.change('ws_a', { active: false, ended: true })
      const ended = await world.told()
      expect(ended.map((mail) => [mail.to, mail.subject])).toEqual([
        ['ada@example.com', 'The Pro plan of Acme has ended'],
        ['grace@example.com', 'You no longer have access to Acme'],
      ])
      expect(ended[0]!.text).toContain('It was not paid, and nothing is due for it any more.')
      expect(ended[0]!.text).toContain('Its one teammate was removed and told so')
    })

    test('a second workspace is told it is locked, when it is cancelled, when a payment fails and when the plan ends', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_home', 'Home', ADA, 'ada@example.com')
      await world.workspace('ws_b', 'Side Project', ADA, 'ada@example.com')
      await world.change('ws_b')
      await world.told()

      await world.change('ws_b', { cancelsAt: START + 30 * DAY })
      expect((await world.told())[0]!.text).toContain(
        'On that day the workspace is locked until a plan is paid again, or you close it.',
      )
      await world.change('ws_b', { cancelsAt: null })
      await world.told()

      await world.change('ws_b', { active: false, overdue: true })
      const failed = await world.told()
      expect(failed[0]!.text).toContain('the workspace is locked: nothing is sent from it and nobody can work in it.')
      expect((await world.store.get('workspaces', 'ws_b', 'ws_b'))?.plan).toMatchObject({ id: 'none', held: 'pro' })

      await world.change('ws_b', { active: false, ended: true })
      const ended = await world.told()
      expect(ended.map((mail) => mail.subject)).toEqual(['The Pro plan of Side Project has ended'])
      expect(ended[0]!.text).toContain('The workspace is locked until a plan is paid again, or you close it.')
      expect(ended[0]!.text).toContain('Open invitations, if there were any, were withdrawn.')
      expect(ended[0]!.text).toContain(`${BILLING_LINK}ws_b`)
    })

    test('a workspace made by a payment says it is ready, and nothing else', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_home', 'Home', ADA, 'ada@example.com')
      await world.store.put('workspace_orders', {
        id: 'ws_new',
        workspaceId: 'ws_new',
        createdAt: START,
        updatedAt: START,
        userId: ADA.id,
        userName: ADA.name,
        email: ADA.email,
        twoFactor: false,
        memberId: 'mem_new',
        name: 'Side Project',
        image: null,
        planId: 'pro',
        interval: 'month',
      })
      expect(await world.change('ws_new')).toBe(true)
      const ready = await world.told()
      expect(ready.map((mail) => [mail.to, mail.subject])).toEqual([
        ['ada@example.com', 'Your new workspace Side Project is ready'],
      ])
      expect(ready[0]!.text).toContain('Side Project was made on the Pro plan, paid by the month.')
      expect(ready[0]!.text).toContain(`Open the workspace: ${APP}/?workspace=ws_new`)
      await world.change('ws_new')
      expect(await world.told()).toEqual([])
    })

    test('the owner and the admins hear at four fifths and at the limit, once a month for each kind', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'billing@example.com')
      await world.teammate('ws_a', GRACE, { role: 'admin' })
      await world.teammate('ws_a', LINUS, { role: 'member' })
      const counted = (limitId: DashboardLimitId, count: number) => sentFrom(world, limitId, count)

      await counted('transactional', 79)
      expect(await world.told()).toEqual([])
      await counted('transactional', 1)
      const near = await world.told()
      expect(near.map((mail) => [mail.to, mail.subject])).toEqual([
        ['ada@example.com', 'Acme has used 80 of 100 emails from your app this month'],
        ['grace@example.com', 'Acme has used 80 of 100 emails from your app this month'],
      ])
      expect(near[0]!.text).toContain('Acme has used 80 of 100 emails from your app this month. Its Free plan includes 100.')
      expect(near[0]!.text).toContain('At 100, sending them stops until the count starts again on 1 January 2027. The Starter plan includes 20,000 emails from your app.')
      expect(near[0]!.text).toContain(`See usage: ${USAGE_LINK}ws_a`)

      await counted('transactional', 19)
      expect(await world.told()).toEqual([])
      await counted('transactional', 1)
      const reached = await world.told()
      expect(reached.map((mail) => mail.subject)).toEqual([
        'Acme has used all 100 emails from your app of this month',
        'Acme has used all 100 emails from your app of this month',
      ])
      expect(reached[0]!.text).toContain('Sending them has stopped, and starts again on 1 January 2027. The Starter plan includes 20,000 emails from your app.')
      expect(await counted('transactional', 1)).toBe(false)
      expect(await world.told()).toEqual([])

      await counted('marketing', 100)
      expect((await world.told()).map((mail) => mail.subject)).toEqual([
        'Acme has used all 100 emails to audiences of this month',
        'Acme has used all 100 emails to audiences of this month',
      ])
      await countEmails(world.store, world.ports, 'ws_a', 'received', 100)
      expect(await world.told()).toEqual([])

      world.clock.now = Date.UTC(2027, 0, 2)
      await counted('transactional', 80)
      const again = await world.told()
      expect(again.map((mail) => mail.subject)).toEqual([
        'Acme has used 80 of 100 emails from your app this month',
        'Acme has used 80 of 100 emails from your app this month',
      ])
      expect(again[0]!.text).toContain('1 February 2027')
    })

    test('on a paid plan with no price for extra emails sending stops too, the letters name the next plan, and received mail sends none', async () => {
      await whileItStops('starter', async () => {
        const world = worldOf(kind)
        await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
        await world.change('ws_a', { planId: 'starter' })
        await world.told()
        const counted = (limitId: DashboardLimitId, count: number) => sentFrom(world, limitId, count)

        await counted('transactional', 16_120)
        const near = await world.told()
        expect(near.map((mail) => mail.subject)).toEqual(['Acme has used 16,120 of 20,000 emails from your app this month'])
        expect(near[0]!.text).toContain('At 20,000, sending them stops until the count starts again on 1 January 2027. The Pro plan includes 100,000 emails from your app.')

        expect(await counted('transactional', 4_000)).toBe(false)
        expect(await world.told()).toEqual([])
        await counted('transactional', 3_880)
        const reached = await world.told()
        expect(reached.map((mail) => mail.subject)).toEqual(['Acme has used all 20,000 emails from your app of this month'])
        expect(reached[0]!.text).toContain('Sending them has stopped, and starts again on 1 January 2027. The Pro plan includes 100,000 emails from your app.')
        expect(reached[0]!.text).not.toContain('$')

        await countEmails(world.store, world.ports, 'ws_a', 'received', 20_000)
        expect(await world.told()).toEqual([])
      })
    })

    test('on a plan that goes on past its limit the letters say so and what it costs, once each', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      await world.change('ws_a')
      await world.told()
      const counted = (limitId: DashboardLimitId, count: number) => sentFrom(world, limitId, count)

      await counted('transactional', 80_120)
      const near = await world.told()
      expect(near.map((mail) => mail.subject)).toEqual(['Acme has used 80,120 of 100,000 emails from your app this month'])
      expect(near[0]!.text).toContain('Past 100,000 nothing stops: every 1,000 more cost $0.60 before tax. The count starts again on 1 January 2027. The Max plan includes 500,000 emails from your app.')

      expect(await counted('transactional', 20_000)).toBe(true)
      const reached = await world.told()
      expect(reached.map((mail) => mail.subject)).toEqual(['Acme has used all 100,000 emails from your app of this month'])
      expect(reached[0]!.text).toContain('Nothing stops. From here on every 1,000 more cost $0.60 before tax, until the count starts again on 1 January 2027. The Max plan includes 500,000 emails from your app.')
      expect(reached[0]!.text).not.toContain('Sending them has stopped')
      await counted('transactional', 50_000)
      await countEmails(world.store, world.ports, 'ws_a', 'received', 100_000)
      expect(await world.told()).toEqual([])

      await world.change('ws_a', { planId: 'max' })
      await world.told()
      await counted('transactional', 300_000)
      const largest = (await world.told())[0]!.text
      expect(largest).toContain('Past 500,000 nothing stops: every 1,000 more cost $0.40 before tax.')
      expect(largest).toContain('Max is the largest plan. If you need more, reply to this email and we agree on an Enterprise plan.')
    })

    test('extra emails that could not be charged are told once, and so is their payment, and the plan stays', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'billing@example.com')
      await world.teammate('ws_a', GRACE, { role: 'admin' })
      await world.change('ws_a', { interval: 'year' })
      await world.told()

      await world.change('ws_a', { interval: 'year', owes: true })
      const unpaid = await world.told()
      expect(unpaid.map((mail) => [mail.to, mail.subject])).toEqual([
        ['ada@example.com', 'The extra emails of Acme are not paid'],
        ['billing@example.com', 'The extra emails of Acme are not paid'],
      ])
      expect(unpaid[0]!.text).toContain(
        'The plan itself is paid and goes on. Until the extra emails are paid too, sending stops at its limit. This payment is not tried again by itself.',
      )
      expect((await world.store.get('workspaces', 'ws_a', 'ws_a'))?.plan).toMatchObject({ id: 'pro', owes: true })
      expect((await world.store.list('members', { workspaceId: 'ws_a', limit: 10, offset: 0 })).total).toBe(2)

      await world.change('ws_a', { interval: 'year', owes: true })
      expect(await world.told()).toEqual([])
      await sentFrom(world, 'transactional', 100_000)
      expect((await world.told())[0]!.text).toContain('Sending them has stopped')

      await world.change('ws_a', { interval: 'year', owes: false })
      const paid = await world.told()
      expect(paid.map((mail) => [mail.to, mail.subject])).toEqual([
        ['ada@example.com', 'The extra emails of Acme are settled'],
        ['billing@example.com', 'The extra emails of Acme are settled'],
      ])
      expect(paid[0]!.text).toContain('Sending goes on past the limit of the plan again.')
      expect((await world.store.get('workspaces', 'ws_a', 'ws_a'))?.plan.owes).toBeUndefined()
    })

    test('a workspace that moves to a larger plan is told again at the limits of that plan, in the same month', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      const moved = async (planId: DashboardPlanId) => {
        await world.change('ws_a', { planId })
        await world.told()
      }
      const counted = async (count: number) => {
        await sentFrom(world, 'marketing', count)
        return (await world.told()).map((mail) => mail.subject)
      }

      await moved('starter')
      expect(await counted(16_000)).toEqual(['Acme has used 16,000 of 20,000 emails to audiences this month'])
      expect(await counted(4_000)).toEqual(['Acme has used all 20,000 emails to audiences of this month'])
      await moved('pro')
      expect(await counted(60_000)).toEqual(['Acme has used 80,000 of 100,000 emails to audiences this month'])
      expect(await counted(20_000)).toEqual(['Acme has used all 100,000 emails to audiences of this month'])
    })

    test('nothing is queued where mail is off, and counting never fails because of an email', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      const mail = world.ports.mail
      world.ports.mail = null
      await world.change('ws_a')
      await sentFrom(world, 'transactional', 100_000)
      expect(await world.queued('ws_a')).toEqual([])
      expect(await sendDueNotices(world.store, world.ports)).toBe(0)

      world.ports.mail = mail
      world.ports.hash = async () => {
        throw new Error('no hash today')
      }
      await sentFrom(world, 'marketing', 100_000)
      await expect(world.change('ws_a', { planId: 'max' })).rejects.toThrow('no hash today')
      expect(await world.store.get('workspaces', 'ws_a', 'ws_a')).toMatchObject({ plan: { id: 'max' }, usage: { marketing: 100_000 } })
      expect(await world.queued('ws_a')).toEqual([])
    })

    test('a workspace closed while its email goes out leaves nothing behind', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      await world.change('ws_a')
      expect(await world.letters('ws_a')).toHaveLength(1)
      const mail = world.ports.mail!
      world.ports.mail = async (letter) => {
        await world.store.removeWorkspace('ws_a')
        return mail(letter)
      }
      expect(await sendDueNotices(world.store, world.ports)).toBe(1)
      expect(await world.queued('ws_a')).toEqual([])
    })

    test('a slow mail service does not keep the rest of the schedule, and what is left goes in the next run', async () => {
      const world = worldOf(kind)
      for (const id of ['a', 'b', 'c', 'd', 'e', 'f']) {
        await world.workspace(`ws_${id}`, `Acme ${id}`, ADA, 'ada@example.com')
        await world.change(`ws_${id}`)
      }
      const mail = world.ports.mail!
      world.ports.mail = async (letter) => {
        world.clock.now += 9_000
        return mail(letter)
      }
      const begun = world.clock.now
      expect(await sendDueNotices(world.store, world.ports)).toBe(3)
      expect(world.clock.now - begun).toBeLessThan(30_000)
      world.ports.mail = mail
      expect(await sendDueNotices(world.store, world.ports)).toBe(3)
      expect(new Set(world.sent.map((letter) => letter.subject)).size).toBe(6)
      expect(await sendDueNotices(world.store, world.ports)).toBe(0)
    })

    test('an email that is not accepted is tried again for a day, six times in all, and old ones are tidied away', async () => {
      const world = worldOf(kind)
      await world.workspace('ws_a', 'Acme', ADA, 'ada@example.com')
      await world.change('ws_a')
      world.state.accepts = false
      const begun = world.clock.now
      for (const [failed, gap] of [5, 30, 120, 360, 900, null].entries()) {
        expect(await world.told()).toEqual([])
        const [row] = await world.letters('ws_a')
        expect([row?.tries, row?.outcome, row?.dueAt]).toEqual(
          gap === null
            ? [failed + 1, 'given_up', null]
            : [failed + 1, 'waiting', world.clock.now + gap * MINUTE],
        )
        if (gap === null) break
        world.clock.now += gap * MINUTE - 1
        expect(await world.told()).toEqual([])
        world.clock.now += 1
      }
      expect(world.clock.now - begun).toBeGreaterThan(DAY - 2 * 60 * MINUTE)
      world.state.accepts = true
      world.clock.now += DAY
      expect(await world.told()).toEqual([])

      await world.change('ws_a', { planId: 'max' })
      world.state.accepts = false
      expect(await world.told()).toEqual([])
      world.state.accepts = true
      world.clock.now += 5 * MINUTE
      expect((await world.told()).map((mail) => mail.subject)).toEqual(['Acme is now on the Max plan'])
      expect((await world.letters('ws_a')).map(({ outcome }) => outcome).toSorted()).toEqual(['given_up', 'sent'])

      expect(await world.letters('ws_a')).toHaveLength(2)
      await tidyOldRows(world.store, world.clock.now + 36 * DAY)
      expect(await world.letters('ws_a')).toHaveLength(2)
      await tidyOldRows(world.store, world.clock.now + 41 * DAY)
      expect(await world.queued('ws_a')).toEqual([])
    })
  })
}

describe('the letters about a plan and its limits', () => {
  test('there is one for every kind, each with a preview, and each names its own file', () => {
    const kinds = valuesOf(DASHBOARD_NOTICE_KINDS)
    expect(Object.keys(DASHBOARD_NOTICE_LETTERS).toSorted()).toEqual(kinds.toSorted())
    const ids = kinds.map((kind) => DASHBOARD_NOTICE_LETTERS[kind].id)
    expect(new Set(ids).size).toBe(kinds.length)
    expect(DASHBOARD_NOTICE_LETTER_SAMPLES.map((sample) => sample.letter.id).toSorted()).toEqual(ids.toSorted())
    for (const sample of DASHBOARD_NOTICE_LETTER_SAMPLES) {
      const letter = sample.letter
      const written = [letter.subject, letter.preview, letter.title, ...letter.lines, ...letter.notes, letter.action?.href ?? '']
      expect(slotsIn(written.join('\n')).filter((slot) => !(slot in sample.values))).toEqual([])
    }
  })

  test('the links open the tabs the dashboard has', () => {
    const app = readFileSync(
      join(import.meta.dir, '..', '..', '..', 'packages', 'app', 'constants', 'dashboard.tsx'),
      'utf8',
    )
    expect(app).toContain(`DASHBOARD_SETTINGS_TAB_PARAM: string = '${DASHBOARD_NOTICE_TAB_PARAM}'`)
    expect(app).toContain(`USAGE: '${DASHBOARD_NOTICE_TABS.USAGE}'`)
    expect(app).toContain(`BILLING: '${DASHBOARD_NOTICE_TABS.BILLING}'`)
    expect(app).toContain(`DASHBOARD_SETTINGS_VIEW_PARAM: string = '${DASHBOARD_NOTICE_VIEW_PARAM}'`)
    expect(app).toContain(`PAYMENTS: '${DASHBOARD_NOTICE_VIEWS.PAYMENTS}'`)
  })
})
