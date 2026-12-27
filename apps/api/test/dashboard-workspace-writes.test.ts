import { describe, expect, test } from 'bun:test'
import { DASHBOARD_ROLE_SCOPES } from '#api/constants/dashboard'
import {
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_PLAN_IDS,
} from '#api/constants/dashboard-sets'
import { applyBillingChange } from '#api/lib/dashboard/billing'
import { ensureHome } from '#api/lib/dashboard/membership'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import { periodOf } from '#api/lib/dashboard/plan-usage'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { workspaceUpdate } from '#api/lib/dashboard/workspace'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardContext,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(),
  d1: () => d1DashboardStore(sqliteD1()),
}

const DAY_MS = 86_400_000

const homeOf = async (store: DashboardStore): Promise<{ ports: DashboardPorts; workspaceId: string }> => {
  const ports = dashboardPorts()
  const workspaceId = await ensureHome(store, ports, {
    id: 'user_test',
    name: 'Owner',
    email: 'owner@example.com',
    image: null,
  })
  return { ports, workspaceId }
}

const meanwhile = (store: DashboardStore, change: () => Promise<unknown>): DashboardStore => {
  let done = false
  const crossed = (read: DashboardStore['get']) => async (collection: DashboardCollection, workspaceId: string, id: string) => {
    const row = await read(collection, workspaceId, id)
    if (!done && collection === 'workspaces') {
      done = true
      await change()
    }
    return row
  }
  return {
    ...store,
    get: crossed(store.get) as DashboardStore['get'],
    recent: crossed(store.recent) as DashboardStore['recent'],
  }
}

const contextOf = (store: DashboardStore, ports: DashboardPorts, workspaceId: string): DashboardContext => ({
  store,
  ports,
  actor: {
    kind: 'session',
    workspaceId,
    userId: 'user_test',
    keyId: null,
    name: 'Owner',
    email: 'owner@example.com',
    image: null,
    role: 'owner',
    scopes: DASHBOARD_ROLE_SCOPES.owner,
    domainId: null,
    mode: 'live',
  },
})

describe.each(Object.keys(STORES))('a write to a workspace on the %s store changes its own fields only', (kind) => {
  test('a plan change from billing does not undo a two-factor rule set while it was being worked out', async () => {
    const store = STORES[kind]!()
    const { workspaceId } = await homeOf(store)
    const now = Date.now()
    const racing = meanwhile(store, () =>
      store.adjust('workspaces', workspaceId, workspaceId, { at: now, set: { requireTwoFactor: true } }),
    )
    const applied = await applyBillingChange(racing, now, {
      workspaceId,
      planId: DASHBOARD_PLAN_IDS.PRO,
      interval: DASHBOARD_BILLING_INTERVALS.MONTH,
      active: true,
      renewsAt: now + 30 * DAY_MS,
    })
    expect(applied).toBe(true)
    const row = await store.get('workspaces', workspaceId, workspaceId)
    expect(row?.plan.id).toBe(DASHBOARD_PLAN_IDS.PRO)
    expect(row?.plan.paidUntil).toBe(now + 30 * DAY_MS)
    expect(row?.requireTwoFactor).toBe(true)
  })

  test('the start of a new month clears the monthly counts and leaves the rule and the name alone', async () => {
    const store = STORES[kind]!()
    const { workspaceId } = await homeOf(store)
    await store.adjust('workspaces', workspaceId, workspaceId, { at: 1, add: { 'usage.transactional': 7 } })
    const stale = (await store.get('workspaces', workspaceId, workspaceId))!
    await store.adjust('workspaces', workspaceId, workspaceId, {
      at: 2,
      set: { requireTwoFactor: true, name: 'Renamed meanwhile' },
    })
    const due = stale.plan.renewsAt + 1
    const renewed = await periodOf(store, due, stale)
    expect(renewed.plan.renewsAt).toBeGreaterThan(stale.plan.renewsAt)
    const row = await store.get('workspaces', workspaceId, workspaceId)
    expect(row?.plan.renewsAt).toBe(renewed.plan.renewsAt)
    expect(row?.usage.transactional).toBe(0)
    expect(row?.requireTwoFactor).toBe(true)
    expect(row?.name).toBe('Renamed meanwhile')
  })

  test('a change of settings keeps a rule and a count that changed while it was being saved', async () => {
    const store = STORES[kind]!()
    const { ports, workspaceId } = await homeOf(store)
    const racing = meanwhile(store, () =>
      store.adjust('workspaces', workspaceId, workspaceId, {
        at: 3,
        add: { 'usage.transactional': 3 },
        set: { requireTwoFactor: true },
      }),
    )
    const view = await runDashboardMethod(workspaceUpdate, contextOf(racing, ports, workspaceId), {
      name: 'Acme Mail',
      replyTo: 'hello@example.com',
    })
    expect(view.name).toBe('Acme Mail')
    expect(view.replyTo).toBe('hello@example.com')
    expect(view.named).toBe(true)
    const row = await store.get('workspaces', workspaceId, workspaceId)
    expect(row?.name).toBe('Acme Mail')
    expect(row?.requireTwoFactor).toBe(true)
    expect(row?.usage.transactional).toBe(3)
  })

  test('settings that were not sent stay as they are', async () => {
    const store = STORES[kind]!()
    const { ports, workspaceId } = await homeOf(store)
    const context = contextOf(store, ports, workspaceId)
    await runDashboardMethod(workspaceUpdate, context, {
      name: 'First name',
      replyTo: 'help@example.com',
      hostImages: false,
    })
    const view = await runDashboardMethod(workspaceUpdate, context, { billingEmail: 'bills@example.com' })
    expect(view.name).toBe('First name')
    expect(view.replyTo).toBe('help@example.com')
    expect(view.hostImages).toBe(true)
    expect(view.billingEmail).toBe('bills@example.com')
  })
})
