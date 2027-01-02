import { beforeEach, describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_BYTES_PER_GIGABYTE } from '#api/constants/dashboard-defaults'
import {
  DASHBOARD_EXTRA_EMAILS_UNIT,
  DASHBOARD_FREE_AI_PER_DAY,
  DASHBOARD_FREE_AI_STEPS_PER_DAY,
  DASHBOARD_FEATURED_INTERVAL,
  DASHBOARD_LARGEST_PLAN,
  DASHBOARD_MOST_AI_PER_DAY,
  DASHBOARD_MOST_AI_STEPS_PER_DAY,
  DASHBOARD_PLAN_ORDER,
  DASHBOARD_PLANS,
  DASHBOARD_SELF_HOSTED_PLAN_ID,
  dashboardMostYearlySaving,
  dashboardPlanAbove,
  dashboardPlanAiPerDay,
  dashboardPlanAiStepsPerDay,
  dashboardPlanCostCents,
  dashboardPlanEmails,
  dashboardPlanFor,
  dashboardPlanMonthlyCents,
  dashboardPlanSends,
  dashboardPlanYearlySaving,
} from '#api/constants/dashboard-plans'
import { fillPath } from '#api/constants/paths'
import {
  DASHBOARD_EMAILS_ON_HOLD,
  DASHBOARD_EMAILS_ON_SERVER,
  DASHBOARD_HOLD_LOCK,
  DASHBOARD_LIMIT_ON_HOLD,
  DASHBOARD_LIMIT_ON_SERVER,
  DASHBOARD_LIMIT_OWING,
  DASHBOARD_STORAGE_ON_LARGEST,
  DASHBOARD_OWING_LOCK,
  DASHBOARD_PLAN_LOCK,
  DASHBOARD_REFUSAL_DETAILS,
} from '#api/constants/dashboard-refusals'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { applyBillingChange } from '#api/lib/dashboard/billing'
import {
  aiAdmits,
  aiPerDayNow,
  aiStepsAllowed,
  countEmails,
  emailRoomOf,
  limitRefused,
  periodOf,
  takeEmails,
  uncountEmail,
} from '#api/lib/dashboard/plan-usage'
import { dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { settleBillingChange } from '#api/lib/dashboard/workspace-orders'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardEmailRow,
  DashboardEnv,
  DashboardPlanOffer,
  DashboardPlanRow,
  DashboardPorts,
  DashboardRefusalDetail,
  DashboardSeed,
  DashboardStore,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardBillingInterval } from '#api/types/types/dashboard-sets'
import { appWords } from '#api-test/app-words'
import { billingStub } from '#api-test/billing-stub'

const ORIGIN = 'http://localhost'
const OWNER = 'nm_live_owner'
const WORKSPACE = 'ws_demo'
const NOW = Date.UTC(2026, 10, 27, 10, 0, 0)
const DAY = 86_400_000
const SENDER = 'Acme <hello@mail.example.com>'
const FREE = DASHBOARD_PLANS.free
const STARTER = DASHBOARD_PLANS.starter
const PRO = DASHBOARD_PLANS.pro
const MAX = DASHBOARD_PLANS.max
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: 'https://api.opensend.test',
  AUTH_SECRET: 'a secret that is long enough to seal with',
}

const STORES: Record<string, (seed: DashboardSeed) => DashboardStore> = {
  memory: (seed) => memoryDashboardStore(seed),
  d1: (seed) => d1DashboardStore(sqliteD1(), () => seed),
}

let makeStore = STORES.memory!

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

const interrupted = (store: DashboardStore, collection: string, act: () => Promise<unknown>): DashboardStore => {
  let done = false
  return new Proxy(store, {
    get: (target, name) => {
      const held = Reflect.get(target, name)
      if (name !== 'amend') return typeof held === 'function' ? held.bind(target) : held
      return async (...given: unknown[]) => {
        if (given[0] === collection && !done) {
          done = true
          await act()
        }
        return held.apply(target, given)
      }
    },
  })
}

const world = (
  planId: string,
  used: Record<string, number> = {},
  connected = true,
  through = (store: DashboardStore): DashboardStore => store,
) => {
  const seed = demoSeed(NOW)
  const store = makeStore({
    rows: { members: seed.rows.members, domains: seed.rows.domains },
    workspace: {
      ...seed.workspace,
      plan: { id: planId, name: 'Stale name', limits: { transactional: 1, domains: 1 }, renewsAt: Date.UTC(2026, 11, 1) },
      usage: used,
    },
  })
  const api = fakePlatform(OWNER, Date.now)
  const clock = { now: NOW }
  const base: DashboardPorts = { ...dashboardPorts(), now: () => clock.now, billing: connected ? billingStub() : null }
  const platform = dashboardPlatform(ENV, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, ENV),
    apiUrl: ENV.API_URL ?? null,
    sign: (value) => signedWith(ENV.AUTH_SECRET ?? '', value),
  }
  const line = through(store)
  const app = dashboardGroupApp({ store: () => line, ports: () => ports, auth: () => null, platform: () => platform })
  const call = async (method: string, path: string, body?: unknown) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: body === undefined ? {} : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      ENV,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const send = (to: string | string[], extra: Record<string, unknown> = {}) =>
    call('POST', API_PATHS.DASHBOARD_EMAILS, { from: SENDER, to, subject: 'Hello', text: 'Hello', ...extra })
  const workspace = async () => (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
  const limit = async (id: string) => (await workspace()).limits.find((each: any) => each.id === id)
  const moves = (planId: keyof typeof DASHBOARD_PLANS) =>
    applyBillingChange(store, clock.now, {
      workspaceId: WORKSPACE,
      planId,
      interval: 'month',
      active: true,
      ended: false,
      renewsAt: clock.now + 30 * DAY,
    })
  const settles = (planId: keyof typeof DASHBOARD_PLANS | null, extra: Record<string, unknown> = {}) =>
    settleBillingChange(store, ports, {
      workspaceId: WORKSPACE,
      planId: planId ?? 'pro',
      interval: 'month',
      active: planId !== null,
      ended: false,
      renewsAt: clock.now + 30 * DAY,
      ...extra,
    })
  const letters = async () =>
    (await store.list('notices', { workspaceId: WORKSPACE, limit: 100, offset: 0 })).rows.map((row) => `${row.kind} ${row.to}`).toSorted()
  const used_ = async (id: string) => (await store.get('workspaces', WORKSPACE, WORKSPACE))!.usage[id] ?? 0
  return { store, ports, api, clock, call, send, workspace, limit, moves, settles, letters, used: used_ }
}

describe('what a plan costs', () => {
  test('the plans are the ones the owner set on 2026-12-22, a year as of 2027-01-01, and an extra email costs what one in the plan does', () => {
    const shown = DASHBOARD_PLAN_ORDER.map((id) => {
      const { name, priceCents, yearlyPriceCents, limits, aiPerDay, aiStepsPerDay } = DASHBOARD_PLANS[id]
      const held = ['transactional', 'contacts', 'domains', 'members'].map((limit) => (limit in limits ? limits[limit] : 'no limit'))
      return [name, priceCents, yearlyPriceCents, ...held, aiPerDay, aiStepsPerDay]
    })
    expect(shown).toEqual([
      ['Free', 0, 0, 100, 500, 1, 1, 20, 20],
      ['Starter', 2_000, 18_000, 20_000, 50_000, 'no limit', 'no limit', 200, 500],
      ['Pro', 6_000, 48_000, 100_000, 200_000, 'no limit', 'no limit', 200, 500],
      ['Max', 20_000, 144_000, 500_000, 'no limit', 'no limit', 'no limit', 200, 500],
    ])
    expect([STARTER, PRO, MAX].map((plan) => dashboardPlanMonthlyCents(plan, 'year'))).toEqual([1_500, 4_000, 12_000])
    expect(DASHBOARD_PLAN_ORDER.map((id) => DASHBOARD_PLANS[id].extraEmailCents)).toEqual([null, 100, 60, 40])
    for (const plan of [STARTER, PRO, MAX]) {
      expect(plan.extraEmailCents).toBe((plan.priceCents / plan.limits.transactional!) * DASHBOARD_EXTRA_EMAILS_UNIT)
    }
    for (const id of DASHBOARD_PLAN_ORDER) {
      const { limits } = DASHBOARD_PLANS[id]
      expect([limits.marketing, limits.received]).toEqual([limits.transactional, limits.transactional])
    }
    expect(DASHBOARD_PLAN_ORDER.at(-1)).toBe(DASHBOARD_LARGEST_PLAN)
  })

  test('the AI calls of a day follow the plan, none for a locked workspace and the most for a server of its own', () => {
    const named = ['none', 'free', 'starter', 'pro', 'max', 'growth', DASHBOARD_SELF_HOSTED_PLAN_ID]
    expect(named.map(dashboardPlanAiPerDay)).toEqual([0, 20, 200, 200, 200, 200, 200])
    expect([DASHBOARD_FREE_AI_PER_DAY, DASHBOARD_MOST_AI_PER_DAY]).toEqual([20, 200])
    expect(named.map(dashboardPlanAiStepsPerDay)).toEqual([0, 20, 500, 500, 500, 500, 500])
    expect([DASHBOARD_FREE_AI_STEPS_PER_DAY, DASHBOARD_MOST_AI_STEPS_PER_DAY]).toEqual([20, 500])
  })

  test('a year is cheaper than twelve months, and the saving is read from the object and never said too large', () => {
    expect([FREE, STARTER, PRO, MAX].map((plan) => dashboardPlanYearlySaving(plan))).toEqual([0, 25, 33, 40])
    expect(dashboardMostYearlySaving()).toBe(40)
    for (const plan of [STARTER, PRO, MAX]) {
      const twelveMonths = 12 * plan.priceCents
      expect(plan.yearlyPriceCents).toBeLessThan(twelveMonths)
      expect(dashboardPlanYearlySaving(plan) * twelveMonths).toBeLessThanOrEqual(100 * (twelveMonths - plan.yearlyPriceCents))
      expect(dashboardPlanMonthlyCents(plan, 'month')).toBe(plan.priceCents)
      expect(dashboardPlanMonthlyCents(plan, 'year')).toBe(Math.round(plan.yearlyPriceCents / 12))
    }
  })

  test('the plan that fits is the one that costs least for the volume, with its extra emails, and of two at one price the larger', () => {
    expect(dashboardPlanFor(dashboardPlanEmails(FREE))?.id).toBe('free')
    expect(dashboardPlanFor(dashboardPlanEmails(FREE) + 1)?.id).toBe('starter')
    expect(dashboardPlanFor(dashboardPlanEmails(STARTER))?.id).toBe('starter')
    const steps: [DashboardPlanOffer, DashboardPlanOffer][] = [[STARTER, PRO], [PRO, MAX]]
    const intervals: DashboardBillingInterval[] = ['month', 'year']
    for (const [plan, above] of steps) {
      expect(dashboardPlanFor(dashboardPlanEmails(plan) + 1)?.id).toBe(plan.id)
      for (const interval of intervals) {
        const apart = dashboardPlanMonthlyCents(above, interval) - dashboardPlanMonthlyCents(plan, interval)
        const even = dashboardPlanEmails(plan) + Math.round((apart / plan.extraEmailCents!) * 1_000)
        expect(dashboardPlanFor(even - 1_000, interval)?.id).toBe(plan.id)
        expect(dashboardPlanFor(even + 1_000, interval)?.id).toBe(above.id)
      }
    }
    expect([STARTER, PRO].map((plan) => dashboardPlanCostCents(plan, 'month', 60_000))).toEqual([6_000, 6_000])
    expect(dashboardPlanFor(60_000)?.id).toBe('pro')
    expect(dashboardPlanFor(100 * dashboardPlanEmails(MAX))?.id).toBe('max')
    expect(dashboardPlanSends(FREE, dashboardPlanEmails(FREE))).toBe(true)
    expect(dashboardPlanSends(FREE, dashboardPlanEmails(FREE) + 1)).toBe(false)
    expect(dashboardPlanSends(STARTER, dashboardPlanEmails(STARTER) + 1)).toBe(true)
  })

  test('what a volume costs is the plan and each extra email at its rate', () => {
    expect(dashboardPlanCostCents(PRO, 'month', dashboardPlanEmails(PRO))).toBe(6_000)
    expect(dashboardPlanCostCents(PRO, 'month', dashboardPlanEmails(PRO) + 1_000)).toBe(6_060)
    expect(dashboardPlanCostCents(PRO, 'year', dashboardPlanEmails(PRO) + 50_000)).toBe(4_000 + 3_000)
    expect(dashboardPlanCostCents(MAX, 'month', dashboardPlanEmails(MAX) + 250_000)).toBe(20_000 + 10_000)
    expect(dashboardPlanCostCents(PRO, 'month', 150_000, 250_000)).toBe(6_000 + 3_000 + 9_000)
    expect(dashboardPlanFor(50_000)?.id).toBe('starter')
    expect(dashboardPlanFor(50_000, 'month', 50_000)?.id).toBe('pro')
    expect(dashboardPlanSends(FREE, 100, 101)).toBe(false)
  })

  test('the plan above is the next one with more of what ran out', () => {
    const above = (planId: string, limitId: Parameters<typeof dashboardPlanAbove>[1]) =>
      dashboardPlanAbove(planId, limitId)?.id ?? null
    expect(['transactional', 'marketing', 'contacts'].map((id) => above('free', id as 'contacts'))).toEqual(['starter', 'starter', 'starter'])
    expect(above('free', 'domains')).toBe('starter')
    expect(above('starter', 'transactional')).toBe('pro')
    expect(above('starter', 'domains')).toBeNull()
    expect(above('starter', 'storage')).toBe('max')
    expect(above('pro', 'contacts')).toBe('max')
    expect(above('max', 'transactional')).toBeNull()
    expect(above('growth', 'transactional')).toBeNull()
  })
})

describe('the pricing page', () => {
  const APP = join(import.meta.dir, '../../../packages/app')
  const shown = (): { head: string[]; rows: string[][]; ids: string[] } => {
    const code = [
      `import { homepagePricingHead, homepagePricingRows } from ${JSON.stringify(join(APP, 'lib/homepage-pricing.ts'))}`,
      `import { HOMEPAGE_PRICING_TABLE_LIMITS } from ${JSON.stringify(join(APP, 'constants/homepage-pricing.ts'))}`,
      'console.log(JSON.stringify({ head: homepagePricingHead(), rows: homepagePricingRows(), ids: HOMEPAGE_PRICING_TABLE_LIMITS.map((limit) => limit.id) }))',
    ].join('\n')
    const run = Bun.spawnSync(['bun', '-e', code], {
      env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' },
      cwd: APP,
    })
    const out = run.stdout.toString().trim()
    if (run.exitCode !== 0 || out === '') throw new Error(run.stderr.toString())
    return JSON.parse(out)
  }

  test('lists every limit of every plan from the plans object, storage written as the Usage tab writes it', () => {
    const { head, rows, ids } = shown()
    const plans = DASHBOARD_PLAN_ORDER.map((id) => DASHBOARD_PLANS[id])
    expect(head.slice(1)).toEqual(plans.map((plan) => plan.name))
    expect([...ids].sort()).toEqual(Object.keys(FREE.limits).sort())
    ids.forEach((id, index) => {
      expect(rows[index + 2]!.slice(1)).toEqual(
        plans.map((plan) => {
          const limit = plan.limits[id as keyof typeof plan.limits]
          if (limit === undefined) return 'Unlimited'
          if (id === 'storage') return `${limit / DASHBOARD_BYTES_PER_GIGABYTE} GB`
          return limit < 1_000_000 ? limit.toLocaleString('en') : `${limit / 1_000_000} million`
        }),
      )
    })
    expect(rows.find((row) => row[0] === 'Storage')).toEqual(['Storage', '1 GB', '10 GB', '10 GB', '100 GB'])
    expect(rows.find((row) => row[0] === 'API requests a month')).toEqual([
      'API requests a month',
      '100,000',
      '1 million',
      '1 million',
      '10 million',
    ])
    const daily = rows.filter(([label]) => label!.endsWith(' a day') || label!.startsWith('Daily'))
    expect(daily).toEqual([
      ['Emails read by inbox agents a day', '20', '200', '200', '200'],
      ['Texts written by AI a day', '20', '200', '200', '200'],
      ['AI steps in automations a day', '20', '500', '500', '500'],
      ['Daily sending limit', 'None', 'None', 'None', 'None'],
    ])
    expect(rows.at(-1)).toEqual([
      'Past the email limit',
      'Sending stops',
      '$1.00 per extra 1,000 emails',
      '$0.60 per extra 1,000 emails',
      '$0.40 per extra 1,000 emails',
    ])
  })

  test('shows a yearly plan by the month with the monthly price beside it, and never what a whole year comes to', () => {
    const PRICING = 'lib/homepage-pricing.ts'
    const paid = [STARTER, PRO, MAX]
    const both = paid.flatMap((plan) => [[plan, 'year'], [plan, 'month']])
    expect(DASHBOARD_FEATURED_INTERVAL).toBe('year')
    expect(appWords<string>(PRICING, 'homepagePlanCaption', [[FREE, 'year'], ...both.slice(0, 2)])).toEqual([
      'per month, on our cloud',
      'per month, paid yearly',
      'per month, paid monthly',
    ])
    expect(appWords<string | null>(PRICING, 'homepagePlanOther', [[FREE, 'year'], ...both])).toEqual([
      null,
      '$20 per month, paid monthly',
      '$15 per month, paid yearly',
      '$60 per month, paid monthly',
      '$40 per month, paid yearly',
      '$200 per month, paid monthly',
      '$120 per month, paid yearly',
    ])
    const { rows } = shown()
    expect(rows.slice(0, 2)).toEqual([
      ['Price a month, paid yearly', '$0', '$15', '$40', '$120'],
      ['Price a month, paid monthly', '$0', '$20', '$60', '$200'],
    ])
    const questions = appWords<{ q: string; a: string }[]>(PRICING, 'homepagePricingQuestions', [[]])[0]!
    const yearly = questions.find(({ q }) => q.includes('yearly'))!
    expect(yearly.a).toStartWith(
      '25% on Starter, 33% on Pro and 40% on Max. Starter then costs $15 a month instead of $20, Pro $40 instead of $60, and Max $120 instead of $200.',
    )
    expect(yearly.a).toContain('You pay for the year at once')
    const PRICES = 'lib/dashboard-prices.ts'
    const listed = appWords<string>(PRICES, 'planPriceOf', both)
    expect(listed).toEqual([
      '$15.00 a month',
      '$20.00 a month',
      '$40.00 a month',
      '$60.00 a month',
      '$120.00 a month',
      '$200.00 a month',
    ])
    expect(appWords<string | null>(PRICES, 'planPaidOf', [[FREE, 'year'], ...both.slice(0, 2)])).toEqual([
      null,
      'paid yearly',
      null,
    ])
    const [docs] = appWords<{ rows: string[][] }>('lib/docs-views.ts', 'docsPlansTable', [[]])
    expect(docs!.rows[0]).toEqual(['Price a month, paid yearly', '$0.00', '$15.00', '$40.00', '$120.00'])
    const words = JSON.stringify([rows, questions, listed, docs])
    for (const plan of paid) {
      const year = plan.yearlyPriceCents / 100
      expect(words).not.toContain(`$${year.toLocaleString('en')}`)
      expect(words).not.toContain(`$${year}`)
    }
  })

  test('the switch to a year says the most any plan saves, the same on the pricing page and in the dashboard', () => {
    const label = `Yearly, save up to ${dashboardMostYearlySaving()}%`
    expect(appWords<string>('lib/homepage-pricing.ts', 'homepageYearlyLabel', [[]])).toEqual([label])
    const [items] = appWords<{ value: string; label: string }[]>('constants/dashboard-settings.tsx', 'DASHBOARD_SETTINGS_INTERVAL_ITEMS', [[]])
    expect(items!.map(({ value, label: text }) => [value, text])).toEqual([['year', label], ['month', 'Monthly']])
  })

  test('the calculator says what each plan costs with its extra emails, and names the cheapest one', () => {
    const PRICING = 'lib/homepage-pricing.ts'
    const estimates = appWords<string>(PRICING, 'homepagePlanEstimate', [
      [FREE, 'month', 1_000],
      [STARTER, 'month', 20_000],
      [STARTER, 'month', 35_000],
      [PRO, 'month', 200_000],
      [PRO, 'year', 200_000],
      [MAX, 'month', 1_000_000],
    ])
    expect(estimates).toEqual([
      'Stops at 100 emails a month.',
      'Covers 20,000 emails a month.',
      '35,000 emails cost about $35 a month: 15,000 are extra.',
      '200,000 emails cost about $120 a month: 100,000 are extra.',
      '200,000 emails cost about $100 a month: 100,000 are extra.',
      '1,000,000 emails cost about $400 a month: 500,000 are extra.',
    ])
    const fits = appWords<string>(PRICING, 'homepageFitLine', [
      ['month', 100],
      ['month', 50_000],
      ['month', 75_000],
      ['month', 300_000],
      ['year', 300_000],
      ['month', 1_000_000],
    ])
    expect(fits).toEqual([
      'Free fits. $0 a month.',
      'Starter fits. $50 a month.',
      'Pro fits. $60 a month.',
      'Pro fits. $180 a month.',
      'Max fits. $120 a month, paid yearly.',
      'Max fits. $400 a month.',
    ])
  })

  test('a comparison counts extra emails on both sides, for email alone and with as much marketing', () => {
    const rival = {
      id: 'other',
      freeEmails: 0,
      freeContacts: 0,
      contactsIncluded: false,
      options: [{ plan: 'One', cents: 3_500, emails: 100_000, extraCents: 90 }],
      contacts: [{ cents: 25_000, contacts: 50_000 }],
    }
    const [rows] = appWords<any[]>('lib/homepage-compare.ts', 'homepageComparedAt', [[rival, [50_000, 200_000]]])
    expect(rows!.map(({ emails, oursCents, theirsCents }) => [emails, oursCents, theirsCents])).toEqual([
      [50_000, 5_000, 3_500],
      [200_000, 12_000, 12_500],
    ])
    expect(rows!.map(({ contacts, oursBillCents, billCents }) => [contacts, oursBillCents, billCents])).toEqual([
      [12_500, 6_000, 28_500],
      [50_000, 18_000, 37_500],
    ])
  })
})

describe.each(Object.keys(STORES))('what a plan allows, on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('the limits and the name come from the plans object, not from what the workspace row kept', async () => {
    const { workspace, limit } = world('free')
    expect((await workspace()).plan).toMatchObject({ id: 'free', name: 'Free', stopsAtLimit: true, extraEmailCents: null, interval: null })
    expect((await limit('transactional')).limit).toBe(FREE.limits.transactional)
    expect((await limit('domains')).limit).toBe(FREE.limits.domains)
    const paid = world('pro')
    expect((await paid.workspace()).plan).toMatchObject({ id: 'pro', name: 'Pro', stopsAtLimit: true, extraEmailCents: null })
    expect((await paid.limit('contacts')).limit).toBe(PRO.limits.contacts)
    expect(await paid.limit('domains')).toBeUndefined()
    expect((await paid.workspace()).usage.map((each: any) => each.id)).toContain('domains')
  })

  test('the free plan holds one domain, and a paid plan as many as anyone adds', async () => {
    const { call, moves, store } = world('free')
    for (const domain of (await store.list('domains', { workspaceId: WORKSPACE, limit: 100, offset: 0 })).rows) {
      await store.remove('domains', WORKSPACE, domain.id)
    }
    const add = async (name: string) => (await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name })).body.error?.code ?? 'added'
    expect(await add('one.example.com')).toBe('added')
    expect(await add('two.example.com')).toBe('domain_limit')
    await moves('starter')
    for (const name of ['two', 'three', 'four', 'five']) expect(await add(`${name}.example.com`)).toBe('added')
  })

  test('a plan of its own, which the object does not know, keeps the limits on its row and is never stopped', async () => {
    const { workspace, limit, send } = world('growth', { transactional: 5 })
    expect((await workspace()).plan).toMatchObject({ id: 'growth', name: 'Stale name', stopsAtLimit: false, extraEmailCents: null })
    expect((await limit('transactional')).limit).toBe(1)
    expect((await send('ada@example.com')).status).toBe(200)
  })

  test('the counts of a month start again on the first of the next one', async () => {
    const { clock, limit, workspace, send } = world('free', { transactional: 40, marketing: 7, received: 3, requests: 9, storage: 1234 })
    expect((await limit('transactional')).used).toBe(40)
    expect((await workspace()).plan.renewsAt).toBe('2026-12-01T00:00:00.000Z')
    clock.now = Date.UTC(2026, 11, 1, 0, 0, 1)
    const turned = await workspace()
    expect(turned.plan.renewsAt).toBe('2027-01-01T00:00:00.000Z')
    expect(turned.limits.filter((each: any) => ['transactional', 'marketing', 'received', 'requests'].includes(each.id)).map((each: any) => each.used)).toEqual([0, 0, 0, 0])
    expect(turned.limits.find((each: any) => each.id === 'storage').used).toBe(1234)
    await send('ada@example.com')
    expect((await limit('transactional')).used).toBe(1)
  })
})

describe('what a full limit says', () => {
  const { email_limit: emails, domain_limit: domains, storage_full: storage } = DASHBOARD_REFUSAL_DETAILS
  const [server, onHold, owing] = [DASHBOARD_LIMIT_ON_SERVER, DASHBOARD_LIMIT_ON_HOLD, DASHBOARD_LIMIT_OWING]
  const [held, own] = [DASHBOARD_EMAILS_ON_HOLD, DASHBOARD_EMAILS_ON_SERVER]
  const cases: [string, Partial<DashboardPlanRow>, ...DashboardRefusalDetail[]][] = [
    ['a plan that is paid names a larger one', { id: 'starter', interval: 'month' }, emails, domains, storage],
    ['the free plan names a larger one', { id: 'free' }, emails, domains, storage],
    ['a full storage on the largest plan names no larger one', { id: 'max', interval: 'month' }, emails, domains, DASHBOARD_STORAGE_ON_LARGEST],
    ['a plan on hold names the open invoice', { id: 'free', held: 'pro' }, held, onHold, onHold],
    ['unpaid extra emails stop the sending, and a larger plan waits for them', { id: 'pro', interval: 'year', owes: true }, held, owing, owing],
    ['nor does it while extra emails are unpaid', { id: 'max', interval: 'year', owes: true }, held, domains, DASHBOARD_STORAGE_ON_LARGEST],
    ['extra emails left over from an ended plan are paid before another one', { id: 'free', owes: true }, owing, owing, owing],
    ['a workspace with no plan needs one', { id: 'none' }, DASHBOARD_PLAN_LOCK, DASHBOARD_PLAN_LOCK, DASHBOARD_PLAN_LOCK],
    ['a locked workspace that owes for extra emails pays them first', { id: 'none', owes: true }, DASHBOARD_OWING_LOCK, DASHBOARD_OWING_LOCK, DASHBOARD_OWING_LOCK],
    ['a locked workspace whose plan is on hold needs the payment', { id: 'none', held: 'pro' }, DASHBOARD_HOLD_LOCK, DASHBOARD_HOLD_LOCK, DASHBOARD_HOLD_LOCK],
    ['a server of one\'s own has an owner who sets the limits', { id: DASHBOARD_SELF_HOSTED_PLAN_ID }, own, server, server],
  ]

  test.each(cases)('%s', (_name, plan, ...details) => {
    const row = { plan: { name: '', renewsAt: 0, limits: {}, ...plan } } as DashboardWorkspaceRow
    for (const [index, refusal] of (['email_limit', 'domain_limit', 'storage_full'] as const).entries()) {
      const error = limitRefused(row, refusal)
      const { message, messageKey } = details[index]!
      expect([error.code, error.kind, error.message, error.messageKey]).toEqual([refusal, 'limit_reached', message, messageKey])
    }
  })
})

describe.each(Object.keys(STORES))('at the limit of a plan, on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('sending is refused, by one email or by a batch, and starts again when the month turns', async () => {
    const left = 2
    const { send, call, limit, clock, api } = world('free', { transactional: FREE.limits.transactional! - left })
    const refusal = await send(['a@example.com', 'b@example.com', 'c@example.com'])
    expect({ status: refusal.status, code: refusal.body.error.code }).toEqual({ status: 403, code: 'email_limit' })
    expect(refusal.body.error.message).toBe(DASHBOARD_REFUSAL_DETAILS.email_limit.message)
    const batch = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, {
      emails: [
        { from: SENDER, to: 'a@example.com', subject: 'One', text: 'One' },
        { from: SENDER, to: ['b@example.com', 'c@example.com'], subject: 'Two', text: 'Two' },
      ],
    })
    expect(batch.status).toBe(403)
    expect(batch.body.error.code).toBe('email_limit')
    expect(api.state.emails).toHaveLength(0)
    expect((await send(['a@example.com', 'b@example.com'])).status).toBe(200)
    expect((await limit('transactional')).used).toBe(FREE.limits.transactional)
    expect((await send('d@example.com')).status).toBe(403)
    clock.now += 5 * DAY
    expect((await send('d@example.com')).status).toBe(200)
    expect((await limit('transactional')).used).toBe(1)
  })

  test('a broadcast is refused when its audience is larger than what is left', async () => {
    const { call } = world('free', { marketing: FREE.limits.marketing! })
    const audience = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })).body
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'ada@example.com', audienceIds: [audience.id] })
    const made = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', from: SENDER, audienceId: audience.id, html: '<p>News</p>' })
    const sent = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: made.body.id }), {})
    expect({ status: sent.status, code: sent.body.error?.code }).toEqual({ status: 403, code: 'email_limit' })
  })

  test('a broadcast that comes due with nothing left holds where it is and goes on next month', async () => {
    const { call, store, ports, clock, api } = world('free')
    const audience = await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })
    for (const email of ['ada@example.com', 'grace@example.com', 'alan@example.com']) {
      await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email, audienceIds: [audience.body.id] })
    }
    const made = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', from: SENDER, audienceId: audience.body.id, html: '<p>News</p>' })
    const at = NOW + DAY
    const planned = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: made.body.id }), { scheduledAt: new Date(at).toISOString() })
    expect(planned.body.status).toBe('scheduled')
    await store.adjust('workspaces', WORKSPACE, WORKSPACE, { at: NOW, add: { 'usage.marketing': FREE.limits.marketing! - 2 } })
    clock.now = at + 1
    await advanceDueBroadcasts(store, ports)
    expect(api.state.emails).toHaveLength(2)
    await advanceDueBroadcasts(store, ports)
    expect(api.state.emails).toHaveLength(2)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: made.body.id }))).body).toMatchObject({ status: 'sending', recipients: 2 })
    clock.now = Date.UTC(2026, 11, 1, 0, 5)
    await advanceDueBroadcasts(store, ports)
    expect(api.state.emails).toHaveLength(3)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: made.body.id }))).body).toMatchObject({ status: 'sent', recipients: 3 })
    expect((await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.limits.find((each: any) => each.id === 'marketing').used).toBe(1)
  })

  test('an automation that would send with nothing left pauses itself and says why', async () => {
    const { call, store, ports } = world('free', { transactional: FREE.limits.transactional! })
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Welcome',
      trigger: { kind: 'event', event: 'user.signed_up' },
      steps: [{ id: 'hello', kind: 'send_email', from: SENDER, subject: 'Hello', html: '<p>Hello</p>' }],
    })
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id }))
    await call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name: 'user.signed_up', email: 'new@example.com' })
    await advanceAutomations(store, ports)
    const held = await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: made.body.id }))
    expect(held.body).toMatchObject({ status: 'paused', pausedReason: 'limit' })
    expect(held.body.pausedDetail).toContain('no emails left this month')
    expect(held.body.stats).toMatchObject({ sent: 0, failed: 0 })
  })

  const welcoming = async (planId: string, used: Record<string, number>, through?: (store: DashboardStore) => DashboardStore) => {
    const made = world(planId, used, true, through)
    const { call, store, ports, clock, api } = made
    const { id } = (
      await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
        name: 'Welcome',
        trigger: { kind: 'event', event: 'user.signed_up' },
        steps: [{ id: 'hello', kind: 'send_email', from: SENDER, subject: 'Hello', html: '<p>Hello</p>' }],
      })
    ).body
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id }))
    const signs = async (email: string) => {
      await call('POST', API_PATHS.DASHBOARD_EVENT_SEND, { name: 'user.signed_up', email })
      await advanceAutomations(store, ports)
    }
    const minutes = async (count: number) => {
      for (let minute = 0; minute < count; minute += 1) {
        clock.now += 60_000
        await advanceAutomations(store, ports)
      }
    }
    const state = async () => {
      const { status, pausedReason, pausedDetail } = (await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id }))).body
      return { status, pausedReason, pausedDetail }
    }
    const mailed = () => api.state.emails.map((each) => (each.body.to as string[])[0]!)
    const step = async () => (await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id }))).body.stepStats[0]
    return { ...made, id, signs, minutes, state, mailed, step }
  }

  test('an automation that waits for the limit goes on by itself when the month turns, with the person who waited', async () => {
    const { signs, minutes, state, mailed, clock, used } = await welcoming('starter', { transactional: STARTER.limits.transactional! - 1 })
    await signs('first@example.com')
    await signs('second@example.com')
    expect(mailed()).toEqual(['first@example.com'])
    expect(await state()).toMatchObject({ status: 'paused', pausedReason: 'limit' })
    await minutes(3)
    expect(await state()).toMatchObject({ status: 'paused', pausedReason: 'limit' })
    clock.now = Date.UTC(2026, 11, 1, 0, 0, 30)
    await minutes(3)
    expect(mailed()).toEqual(['first@example.com', 'second@example.com'])
    expect(await state()).toMatchObject({ status: 'active', pausedReason: null })
    await signs('third@example.com')
    expect(mailed()).toEqual(['first@example.com', 'second@example.com', 'third@example.com'])
    expect(await used('transactional')).toBe(2)
  })

  test('and at once when the workspace moves to a larger plan, or a payment that failed arrives, for the plan or for extra emails', async () => {
    const larger = await welcoming('starter', { transactional: STARTER.limits.transactional! })
    await larger.signs('first@example.com')
    expect((await larger.state()).status).toBe('paused')
    await larger.settles('pro')
    await larger.minutes(2)
    expect(await larger.state()).toMatchObject({ status: 'active', pausedReason: null })
    expect(larger.mailed()).toEqual(['first@example.com'])

    const late = await welcoming('starter', { transactional: FREE.limits.transactional! + 1 })
    await late.settles(null, { overdue: true })
    await late.signs('first@example.com')
    expect((await late.state()).status).toBe('paused')
    await late.settles('starter')
    await late.minutes(2)
    expect((await late.state()).status).toBe('active')
    expect(late.mailed()).toEqual(['first@example.com'])

    const owing = await welcoming('starter', { transactional: STARTER.limits.transactional! })
    const paidFor = { customerId: 'cus_1', subscriptionId: 'sub_1' }
    await owing.settles('starter', { ...paidFor, owes: true })
    await owing.signs('first@example.com')
    expect((await owing.state()).status).toBe('paused')
    await owing.settles('starter', paidFor)
    await owing.minutes(2)
    expect((await owing.state()).status).toBe('active')
    expect(owing.mailed()).toEqual(['first@example.com'])
  })

  test('somebody who waited there, or whose email was tried again, counts as one who got to the step', async () => {
    const held = await welcoming('starter', { transactional: STARTER.limits.transactional! })
    await held.signs('first@example.com')
    expect((await held.state()).status).toBe('paused')
    held.clock.now = Date.UTC(2026, 11, 1, 0, 0, 30)
    await held.minutes(3)
    expect(await held.step()).toMatchObject({ entered: 1, done: 1, sent: 1, failed: 0 })

    const again = await welcoming('starter', {})
    const deliver = again.ports.deliver!
    let lost = 2
    again.ports.deliver = async (...given) => {
      const taken = await deliver(...given)
      lost -= 1
      return lost < 0 ? taken : { ...taken, accepted: false, unreachable: true, providerId: null, detail: 'The line was cut.' }
    }
    await again.signs('first@example.com')
    await again.minutes(30)
    expect(lost).toBeLessThan(0)
    expect(await again.step()).toMatchObject({ entered: 1, done: 1, sent: 1, failed: 0 })

    lost = Number.MAX_SAFE_INTEGER
    await again.signs('second@example.com')
    await again.minutes(600)
    expect(await again.step()).toMatchObject({ entered: 2, done: 1, sent: 1, failed: 1 })
  })

  test('an automation a person paused stays paused, whatever the plan does', async () => {
    const { id, call, signs, minutes, state, settles, mailed, clock } = await welcoming('starter', { transactional: STARTER.limits.transactional! })
    await signs('first@example.com')
    expect((await state()).pausedReason).toBe('limit')
    const held = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PAUSE, { id }), { runs: 'hold' })
    expect([held.status, held.body.pausedReason, held.body.pausedDetail]).toEqual([200, 'manual', ''])
    const again = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PAUSE, { id }), { runs: 'hold' })
    expect([again.status, again.body.error.code]).toEqual([409, 'automation_not_active'])
    await settles('pro')
    await minutes(2)
    clock.now = Date.UTC(2026, 11, 1, 0, 0, 30)
    await minutes(2)
    expect(await state()).toMatchObject({ status: 'paused', pausedReason: 'manual' })
    expect(mailed()).toEqual([])
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_RESUME, { id }))
    await minutes(1)
    expect(mailed()).toEqual(['first@example.com'])
  })

  test('a person who pauses it in the very moment it would go on, or would stop at the limit, has the last word', async () => {
    const spent = { transactional: STARTER.limits.transactional! }
    const pause = ({ call, id }: Awaited<ReturnType<typeof welcoming>>) =>
      call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PAUSE, { id }), { runs: 'hold' })
    const waiting = await welcoming('starter', spent)
    await waiting.signs('first@example.com')
    expect(await waiting.state()).toMatchObject({ status: 'paused', pausedReason: 'limit' })
    waiting.clock.now = Date.UTC(2026, 11, 1, 0, 0, 30)
    await advanceAutomations(interrupted(waiting.store, 'automations', () => pause(waiting)), waiting.ports)
    await waiting.minutes(2)
    expect(await waiting.state()).toMatchObject({ status: 'paused', pausedReason: 'manual' })
    expect(waiting.mailed()).toEqual([])

    const going = await welcoming('starter', spent, (store) => interrupted(store, 'automations', () => pause(going)))
    await going.signs('first@example.com')
    expect(await going.state()).toMatchObject({ status: 'paused', pausedReason: 'manual' })
    going.clock.now = Date.UTC(2026, 11, 1, 0, 0, 30)
    await going.minutes(2)
    expect(await going.state()).toMatchObject({ status: 'paused', pausedReason: 'manual' })
    expect(going.mailed()).toEqual([])
    await going.call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_RESUME, { id: going.id }))
    await going.minutes(1)
    expect(going.mailed()).toEqual(['first@example.com'])
  })

  test('one paused to let those inside finish lets them wait for the limit, and stays paused after it', async () => {
    const { id, call, signs, minutes, state, mailed, clock, store } = await welcoming('starter', { transactional: STARTER.limits.transactional! })
    await signs('first@example.com')
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PAUSE, { id }), { runs: 'finish' })
    await minutes(5)
    expect(await state()).toMatchObject({ status: 'paused', pausedReason: 'manual' })
    const { rows } = await store.list('automation_runs', { workspaceId: WORKSPACE, filters: { automationId: id }, limit: 10, offset: 0 })
    expect(rows.map((run) => [run.email, run.status, run.log.at(-1)?.outcome])).toEqual([['first@example.com', 'waiting', 'waiting']])
    expect(rows[0]!.log.at(-1)?.detail).toContain('no emails left this month')
    expect(mailed()).toEqual([])
    clock.now = Date.UTC(2026, 11, 1, 0, 0, 30)
    await minutes(2)
    await signs('second@example.com')
    expect(mailed()).toEqual(['first@example.com'])
    expect(await state()).toMatchObject({ status: 'paused', pausedReason: 'manual' })
    const flow = (await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id }))).body
    expect(flow.stats).toMatchObject({ entered: 1, active: 0, completed: 1, sent: 1 })
  })

  test('one paused to take everybody out sends to nobody once there is room again', async () => {
    const { id, call, signs, minutes, state, mailed, clock } = await welcoming('starter', { transactional: STARTER.limits.transactional! })
    await signs('first@example.com')
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PAUSE, { id }), { runs: 'cancel' })
    clock.now = Date.UTC(2026, 11, 1, 0, 0, 30)
    await minutes(3)
    expect(mailed()).toEqual([])
    expect(await state()).toMatchObject({ status: 'paused', pausedReason: 'manual' })
  })

  test('an email the service took while its answer was lost is sent once, counted once, and lets the person go on', async () => {
    const { signs, minutes, mailed, used, store, ports, id, call, clock } = await welcoming('starter', {})
    const deliver = ports.deliver!
    let lost = 0
    ports.deliver = async (...given) => {
      const taken = await deliver(...given)
      if (lost > 0) return taken
      lost += 1
      return { ...taken, accepted: false, unreachable: true, providerId: null, detail: 'The line was cut.' }
    }
    clock.now = Date.UTC(2026, 10, 27, 23, 58)
    await signs('first@example.com')
    expect(mailed()).toEqual(['first@example.com'])
    expect(await used('transactional')).toBe(0)
    await minutes(8)
    const { rows } = await store.list('automation_runs', { workspaceId: WORKSPACE, filters: { automationId: id }, limit: 10, offset: 0 })
    expect(rows.map((run) => [run.status, run.log.at(-1)?.outcome])).toEqual([['completed', 'sent']])
    expect(mailed()).toEqual(['first@example.com'])
    expect(await used('transactional')).toBe(1)
    expect((await call('GET', API_PATHS.DASHBOARD_EMAILS)).body.data.filter((email: any) => email.to[0] === 'first@example.com')).toHaveLength(1)
  })

  test('an email that was taken while its answer was lost is not sent again after the limit held its step', async () => {
    const { signs, minutes, mailed, used, store, ports, id, clock } = await welcoming('starter', {})
    const deliver = ports.deliver!
    let lost = 0
    ports.deliver = async (...given) => {
      const taken = await deliver(...given)
      if (lost > 0) return taken
      lost += 1
      return { ...taken, accepted: false, unreachable: true, providerId: null, detail: 'The line was cut.' }
    }
    await signs('first@example.com')
    const full = await store.get('workspaces', WORKSPACE, WORKSPACE)
    await store.put('workspaces', { ...full!, usage: { ...full!.usage, transactional: STARTER.limits.transactional! } })
    await minutes(8)
    const runs = async () => (await store.list('automation_runs', { workspaceId: WORKSPACE, filters: { automationId: id }, limit: 10, offset: 0 })).rows
    expect((await runs()).map((run) => run.parked !== null)).toEqual([true])
    clock.now = Date.UTC(2026, 11, 1, 0, 0, 30)
    await minutes(3)
    expect((await runs()).map((run) => [run.status, run.log.at(-1)?.outcome])).toEqual([['completed', 'sent']])
    expect(mailed()).toEqual(['first@example.com'])
    expect(await used('transactional')).toBe(1)
  })

  test('mail that arrives is never turned away', async () => {
    for (const plan of [FREE, PRO]) {
      const { workspace } = world(plan.id, { received: plan.limits.received! + 10 })
      const view = await workspace()
      expect(view.limits.find((each: any) => each.id === 'received').used).toBe(plan.limits.received! + 10)
      expect(view.extra).toEqual({ emails: 0, cents: 0, limit: null })
    }
  })

  test.each([STARTER, PRO, MAX])('$name stops where nobody can be billed for more: nothing is sent past its number and nothing is charged', async (plan) => {
    const { send, workspace, limit, api } = world(plan.id, { transactional: plan.limits.transactional! - 1 })
    expect((await send('a@example.com')).status).toBe(200)
    const refusal = await send('b@example.com')
    expect({ status: refusal.status, code: refusal.body.error.code }).toEqual({ status: 403, code: 'email_limit' })
    expect(api.state.emails).toHaveLength(1)
    expect((await limit('transactional')).used).toBe(plan.limits.transactional)
    expect((await workspace()).extra).toEqual({ emails: 0, cents: 0, limit: null })
  })

  test('it opens again at once when the workspace moves to a larger plan, and the month keeps its count', async () => {
    const { send, limit, moves } = world('starter', { transactional: STARTER.limits.transactional! })
    expect((await send('a@example.com')).status).toBe(403)
    await moves('pro')
    expect((await send('a@example.com')).status).toBe(200)
    expect(await limit('transactional')).toMatchObject({ used: STARTER.limits.transactional! + 1, limit: PRO.limits.transactional })
  })

  test('it stops where no payment service is connected as well', async () => {
    const { send } = world('max', { transactional: MAX.limits.transactional! }, false)
    expect((await send('a@example.com')).status).toBe(403)
  })
})

describe.each(Object.keys(STORES))('what is left of a limit, on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('is asked of the database once more when an older copy of the workspace says there is nothing', async () => {
    const { store, ports, clock, moves } = world('free', { transactional: FREE.limits.transactional! })
    const old = (await store.get('workspaces', WORKSPACE, WORKSPACE))!
    const behind: DashboardStore = { ...store, recent: async () => old as never }
    const asked = async () => [
      await aiAdmits(behind, clock.now, WORKSPACE, DASHBOARD_MOST_AI_PER_DAY),
      (await aiStepsAllowed(behind, clock.now, WORKSPACE, DASHBOARD_MOST_AI_STEPS_PER_DAY)).most,
      (await takeEmails(behind, ports, WORKSPACE, 'transactional', 1))?.after ?? null,
    ]
    expect(await asked()).toEqual([false, DASHBOARD_FREE_AI_STEPS_PER_DAY, null])
    await moves('pro')
    expect(await asked()).toEqual([true, DASHBOARD_MOST_AI_STEPS_PER_DAY, FREE.limits.transactional! + 1])
  })

  test('is nothing for a workspace that is gone, also while an older copy of it is around, and nothing is written for it', async () => {
    const { store, ports, clock } = world('pro')
    const old = (await store.get('workspaces', WORKSPACE, WORKSPACE))!
    await store.removeWorkspace(WORKSPACE)
    const email = { workspaceId: WORKSPACE, createdAt: NOW, mode: 'live' } as DashboardEmailRow
    for (const recent of [store.recent, async () => old as never]) {
      const line: DashboardStore = { ...store, recent }
      expect(await takeEmails(line, ports, WORKSPACE, 'transactional', 1)).toBeNull()
      await countEmails(line, ports, WORKSPACE, 'transactional', 1)
      await uncountEmail(line, ports, email, 1)
      expect(await aiAdmits(line, clock.now, WORKSPACE, DASHBOARD_MOST_AI_PER_DAY + 1)).toBe(false)
    }
    expect(await aiPerDayNow(store, clock.now, WORKSPACE)).toBe(0)
    expect(await aiAdmits(store, clock.now, WORKSPACE, 0)).toBe(false)
    expect(await aiStepsAllowed(store, clock.now, WORKSPACE, 0)).toEqual({ most: 0, roomier: false })
    expect(await store.get('workspaces', WORKSPACE, WORKSPACE)).toBeNull()
  })

  test('has no end where sending goes on, or where the owner of a server set no limit', async () => {
    const { store } = world('pro')
    const row = (await store.get('workspaces', WORKSPACE, WORKSPACE))!
    const roomOf = (plan: object, transactional: number, customerId: string | null = null): number =>
      emailRoomOf({ ...row, customerId, usage: { transactional }, plan: { ...row.plan, ...plan } } as DashboardWorkspaceRow, 'transactional')
    const most = PRO.limits.transactional!
    expect(roomOf({ id: 'pro' }, most - 3)).toBe(3)
    expect(roomOf({ id: 'pro' }, most + 3)).toBe(0)
    expect(roomOf({ id: 'pro', subscriptionId: 'sub_1' }, most + 3, 'cus_1')).toBe(Number.POSITIVE_INFINITY)
    expect(roomOf({ id: 'pro', subscriptionId: 'sub_1', owes: true }, most + 3, 'cus_1')).toBe(0)
    expect(roomOf({ id: DASHBOARD_SELF_HOSTED_PLAN_ID, limits: {} }, 9_999)).toBe(Number.POSITIVE_INFINITY)
    expect(roomOf({ id: DASHBOARD_SELF_HOSTED_PLAN_ID, limits: { transactional: 10 } }, 4)).toBe(6)
  })
})

describe.each(Object.keys(STORES))('the count of a month while much happens at once, on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('emails sent at once go out only as far as the plan allows', async () => {
    const { send, api, used, letters, ports } = world('starter', { transactional: STARTER.limits.transactional! - 3 }, true, slowed)
    ports.mail = async () => ({ accepted: true, detail: '' })
    ports.appUrl = 'https://app.opensend.test'
    const answers = await Promise.all(Array.from({ length: 30 }, (_, index) => send(`p${index}@example.com`)))
    expect(answers.filter((answer) => answer.status === 200)).toHaveLength(3)
    expect(new Set(answers.filter((answer) => answer.status !== 200).map((answer) => answer.body.error.code))).toEqual(new Set(['email_limit']))
    expect(api.state.emails).toHaveLength(3)
    expect(await used('transactional')).toBe(STARTER.limits.transactional!)
    const told = await letters()
    expect(told.length).toBeGreaterThan(0)
    expect(told.every((letter) => letter.startsWith('usage_reached '))).toBe(true)
    expect(new Set(told).size).toBe(told.length)
  })

  test('batches sent at once do too, whole or not at all', async () => {
    const { call, api, used } = world('starter', { transactional: STARTER.limits.transactional! - 150 }, true, slowed)
    const batch = (turn: number) =>
      call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, {
        emails: Array.from({ length: 100 }, (_, index) => ({ from: SENDER, to: `b${turn}-${index}@example.com`, subject: 'One', text: 'One' })),
      })
    const answers = await Promise.all([batch(1), batch(2), batch(3)])
    expect(answers.map((answer) => answer.status).toSorted()).toEqual([200, 403, 403])
    expect(api.state.emails).toHaveLength(100)
    expect(await used('transactional')).toBe(STARTER.limits.transactional! - 50)
  })

  test('an email the service refuses gives its place back', async () => {
    const { send, api, used } = world('starter', { transactional: STARTER.limits.transactional! - 1 })
    api.state.refuseSend = { status: 422, code: 'invalid_parameter', message: 'No.' }
    expect((await send('a@example.com')).status).toBe(422)
    expect(await used('transactional')).toBe(STARTER.limits.transactional! - 1)
    api.state.refuseSend = null
    expect((await send('a@example.com')).status).toBe(200)
  })

  test('nothing counted while the month turns is lost', async () => {
    const { send, call, clock, used, workspace } = world('starter', { transactional: 900, contacts: 40 }, true, slowed)
    clock.now = Date.UTC(2026, 11, 1, 0, 0, 3)
    await Promise.all([
      ...Array.from({ length: 10 }, (_, index) => send(`m${index}@example.com`)),
      ...Array.from({ length: 10 }, (_, index) => call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: `c${index}@example.com` })),
    ])
    expect(await used('transactional')).toBe(10)
    expect(await used('contacts')).toBe(50)
    expect((await workspace()).plan.renewsAt).toBe('2027-01-01T00:00:00.000Z')
  })

  test('an email of last month that is cancelled now leaves the count of this month alone', async () => {
    const { send, call, clock, used, workspace } = world('starter')
    const later = await send(['a@example.com', 'b@example.com', 'c@example.com'], { scheduledAt: new Date(Date.UTC(2026, 11, 5)).toISOString() })
    expect(await used('transactional')).toBe(3)
    clock.now = Date.UTC(2026, 11, 2)
    await send('d@example.com')
    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id: later.body.id }))).status).toBe(200)
    expect(await used('transactional')).toBe(1)
    expect((await workspace()).limits.find((each: any) => each.id === 'transactional').used).toBe(1)
  })

  test('an email cancelled in the very moment the month turns leaves the new month and the bill alone', async () => {
    const { store, ports, clock } = world('pro', { transactional: PRO.limits.transactional! + 5, extra: 5 })
    await store.adjust('workspaces', WORKSPACE, WORKSPACE, {
      at: NOW,
      set: { customerId: 'cus_1', 'plan.subscriptionId': 'sub_1' },
    })
    const row = (await store.get('workspaces', WORKSPACE, WORKSPACE))!
    clock.now = row.plan.renewsAt - 1
    const turning = interrupted(store, 'workspaces', () => periodOf(store, row.plan.renewsAt, row))
    const email = { workspaceId: WORKSPACE, createdAt: NOW, mode: 'live' } as DashboardEmailRow
    await uncountEmail(turning, ports, email, 1)
    const { usage, plan } = (await store.get('workspaces', WORKSPACE, WORKSPACE))!
    expect(plan.renewsAt).toBeGreaterThan(row.plan.renewsAt)
    expect([usage.transactional, usage.extra]).toEqual([0, 0])
    expect((await store.list('usage_reports', { workspaceId: WORKSPACE, limit: 10, offset: 0 })).rows).toEqual([])
  })

  test('an email cancelled twice at once is given back once', async () => {
    const { send, call, used } = world('starter', {}, true, slowed)
    const later = await send(['a@example.com', 'b@example.com'], { scheduledAt: new Date(NOW + 2 * 3_600_000).toISOString() })
    await send('c@example.com')
    const cancel = () => call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id: later.body.id }))
    await Promise.all([cancel(), cancel(), cancel()])
    expect(await used('transactional')).toBe(1)
  })

  test('a renewal that comes after the month turned does not carry the old count over', async () => {
    const { settles, send, clock, used, workspace } = world('starter', { transactional: STARTER.limits.transactional!, marketing: 7 })
    clock.now = Date.UTC(2026, 11, 5, 3)
    await settles('starter', { renewsAt: Date.UTC(2027, 0, 5) })
    expect(await used('transactional')).toBe(0)
    expect(await used('marketing')).toBe(0)
    expect((await workspace()).plan).toMatchObject({ id: 'starter', renewsAt: '2027-01-01T00:00:00.000Z', paidUntil: '2027-01-05T00:00:00.000Z' })
    expect((await send('a@example.com')).status).toBe(200)
  })
})
