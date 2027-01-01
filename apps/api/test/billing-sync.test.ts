import { afterEach, describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { FAKE_STRIPE_KEY } from '#api/constants/fake-stripe'
import { STRIPE_EVENTS } from '#api/constants/stripe'
import { billingSynced, stripeWantedPrices, stripeWantedProducts } from '#api/lib/dashboard/billing-sync'
import { stripeClientOf } from '#api/lib/dashboard/stripe-read'
import { stripeLookupKeys } from '#api/lib/dashboard/stripe-wanted'
import { fakeStripe } from '#api/testing/fake-stripe'
import type { StripeSyncAsked } from '#api/types/interfaces/stripe'
import { filled, HOOK, networkBack } from '#api-test/stripe-world'

const { starter, pro, max } = DASHBOARD_PLANS
const WRITES = new Set(['POST', 'DELETE'])
const API = resolve(import.meta.dir, '..')
const KEPT = 'its signing secret is in envless now, as STRIPE_WEBHOOK_SECRET. Run secrets:push to hand it to the Worker.'
const READ_THERE = 'its signing secret is in the dashboard of Stripe, under Webhooks. Set it as STRIPE_WEBHOOK_SECRET in envless and run secrets:push.'

afterEach(networkBack)

const accountOf = () => {
  const stripe = fakeStripe()
  globalThis.fetch = stripe.fetcher
  const synced = async (asked: Partial<StripeSyncAsked> = {}) => {
    const said: string[] = []
    stripe.calls.length = 0
    await billingSynced(await stripeClientOf(stripe.key), { apply: false, reprice: false, connects: true, hook: HOOK, tax: '', ...asked }, (line) => said.push(line))
    return { said, writes: stripe.calls.filter(({ method }) => WRITES.has(method)).map(({ method, path }) => `${method} ${path}`) }
  }
  return { stripe, synced }
}

describe('what the payment service should hold', () => {
  test('a product for each paid plan and one for extra emails, each saying what it includes in the numbers of the plans', () => {
    const products = stripeWantedProducts()
    expect(products.map(({ id }) => id)).toEqual(['plan_starter', 'plan_pro', 'plan_max', 'extra_emails'])
    const [forStarter, forPro, forMax] = products.map(({ description }) => description)
    for (const line of [
      'Emails from your app: 20,000 a month.',
      'Emails to your audiences: 20,000 a month.',
      'Contacts: 50,000.',
      'Domains: unlimited.',
      'Team members: unlimited.',
      'API requests: 1,000,000 a month.',
      'Storage: 10 GB.',
      'Every 1,000 emails you send past the limit cost $0.50, counted email by email.',
    ]) {
      expect(forStarter).toContain(line)
    }
    expect(forPro).toContain('Every 1,000 emails you send past the limit cost $0.60, counted email by email.')
    expect(forMax).toContain('Contacts: unlimited.')
    expect(forMax).toContain('Every 1,000 emails you send past the limit cost $0.40, counted email by email.')
  })

  test('a price for each paid plan and period, and one for each extra email, from the plans', () => {
    const prices = stripeWantedPrices('mtr_1').map((price) => [
      price.lookup_key,
      String(price.unit_amount_decimal),
      price.recurring?.interval,
      price.recurring?.usage_type,
      price.recurring?.meter ?? null,
      price.metadata,
    ])
    expect(prices).toEqual([
      ['plan_starter_month', String(starter.priceCents), 'month', 'licensed', null, { planId: 'starter' }],
      ['plan_starter_year', String(starter.yearlyPriceCents), 'year', 'licensed', null, { planId: 'starter' }],
      ['plan_pro_month', String(pro.priceCents), 'month', 'licensed', null, { planId: 'pro' }],
      ['plan_pro_year', String(pro.yearlyPriceCents), 'year', 'licensed', null, { planId: 'pro' }],
      ['plan_max_month', String(max.priceCents), 'month', 'licensed', null, { planId: 'max' }],
      ['plan_max_year', String(max.yearlyPriceCents), 'year', 'licensed', null, { planId: 'max' }],
      ['extra_emails_starter', '0.05', 'month', 'metered', 'mtr_1', { planId: 'starter' }],
      ['extra_emails_pro', '0.06', 'month', 'metered', 'mtr_1', { planId: 'pro' }],
      ['extra_emails_max', '0.04', 'month', 'metered', 'mtr_1', { planId: 'max' }],
    ])
    expect(stripeWantedPrices('mtr_1').every(({ currency, tax_behavior }) => currency === 'usd' && tax_behavior === 'exclusive')).toBe(true)
  })

  test('the price keys fit in the one question a checkout asks, which takes ten', () => {
    expect(stripeLookupKeys().toSorted()).toEqual(stripeWantedPrices('mtr_1').map(({ lookup_key }) => lookup_key!).toSorted())
    expect(stripeLookupKeys().length).toBeLessThanOrEqual(10)
  })
})

describe('bringing the payment service in step', () => {
  test('without --apply it says what is missing and changes nothing', async () => {
    const { stripe, synced } = accountOf()
    const { said, writes } = await synced()
    expect(writes).toEqual([])
    expect(said.filter((line) => line.endsWith('is missing'))).toHaveLength(4 + 1 + 9 + 1 + 1)
    expect(stripe.products).toEqual([])
  })

  test('with it, it makes everything once, and the next run finds everything in step', async () => {
    const { stripe, synced } = accountOf()
    const { said } = await synced({ apply: true })
    expect([stripe.products.length, stripe.meters.length, stripe.prices.length, stripe.portals.length, stripe.hooks.length]).toEqual([4, 1, 9, 1, 1])
    expect(stripe.meters[0]).toMatchObject({
      event_name: 'extra_emails',
      default_aggregation: { formula: 'sum' },
      customer_mapping: { type: 'by_id', event_payload_key: 'stripe_customer_id' },
      value_settings: { event_payload_key: 'value' },
    })
    expect(stripe.hooks[0]).toMatchObject({ url: HOOK, status: 'enabled' })
    expect((stripe.hooks[0]!.enabled_events as string[]).toSorted()).toEqual(Object.values(STRIPE_EVENTS).toSorted())
    expect(stripe.portals[0]).toMatchObject({
      features: {
        customer_update: { enabled: true, allowed_updates: ['address', 'name', 'tax_id'] },
        subscription_cancel: { enabled: true, mode: 'at_period_end' },
        subscription_update: { enabled: false },
        payment_method_update: { enabled: true },
        invoice_history: { enabled: true },
      },
    })
    expect(said).toContain(READ_THERE)
    expect(said.join('\n')).not.toContain(stripe.hookSecret)
    for (const apply of [false, true]) {
      const again = await synced({ apply })
      expect(again.writes).toEqual([])
      expect(again.said.filter((line) => !line.endsWith('is in step') && !line.includes('takes payments'))).toEqual([])
    }
  })

  test('a text, a webhook or a billing page that was changed by hand is put right', async () => {
    const { stripe, synced } = accountOf()
    await filled(stripe)
    stripe.products[1]!.description = 'An older text'
    stripe.hooks[0]!.enabled_events = ['invoice.paid']
    stripe.hooks[0]!.status = 'disabled'
    ;(stripe.portals[0] as any).features.subscription_update.enabled = true
    const seen = (await synced()).said.join('\n')
    expect(seen).toContain('has description An older text and should have')
    expect(seen).toContain(`the webhook ${HOOK} has status disabled and should have enabled`)
    expect(seen).toContain('the billing page has features.subscription_update.enabled true and should have false')
    const { writes } = await synced({ apply: true })
    expect(writes).toEqual([
      'POST /v1/products/plan_pro',
      `POST /v1/billing_portal/configurations/${stripe.portals[0]!.id}`,
      `POST /v1/webhook_endpoints/${stripe.hooks[0]!.id}`,
    ])
    expect((await synced()).said.filter((line) => line.includes('should have'))).toEqual([])
  })

  test('a price that differs is only said, and is replaced when --prices asks for it, for whoever buys from then on', async () => {
    const { stripe, synced } = accountOf()
    await filled(stripe)
    const held = stripe.prices.find(({ lookup_key }) => lookup_key === 'plan_pro_month')!
    held.unit_amount = 5_000
    held.unit_amount_decimal = '5000'
    const said = await synced({ apply: true })
    expect(said.writes).toEqual([])
    expect(said.said).toContain(`the price plan_pro_month has unit_amount_decimal 5000 and should have ${pro.priceCents}`)
    expect((await synced({ reprice: true })).writes).toEqual([])
    const { writes } = await synced({ apply: true, reprice: true })
    expect(writes).toEqual(['POST /v1/prices'])
    expect([held.lookup_key, held.active]).toEqual([null, true])
    const now = stripe.prices.filter(({ lookup_key }) => lookup_key === 'plan_pro_month')
    expect(now.map(({ unit_amount }) => unit_amount)).toEqual([pro.priceCents])
    expect((await synced({ apply: true, reprice: true })).writes).toEqual([])
  })

  test('says when no payment can be taken, when events do not arrive and when tax is not set up', async () => {
    const { stripe, synced } = accountOf()
    await filled(stripe)
    stripe.charges_enabled = false
    stripe.undelivered = true
    stripe.events.push({ id: 'evt_late', object: 'event', type: 'invoice.paid' } as never)
    stripe.tax = 'pending'
    const { said } = await synced({ tax: 'automatic' })
    expect(said).toContain('some events have not arrived yet: see the webhook in the dashboard')
    expect(said).toContain('Stripe takes no payments for this account yet: finish its activation in the dashboard')
    expect(said).toContain('STRIPE_TAX is automatic, but Stripe Tax is not set up in the dashboard')
    expect((await synced({ tax: 'managed' })).said).toContain('STRIPE_TAX is managed, so a checkout works only once Managed Payments is on')
  })

  test('says which colour of the account differs, and where only a person can change it', async () => {
    const { stripe, synced } = accountOf()
    await filled(stripe)
    const aboutLook = async (branding: object) => {
      Object.assign(stripe.branding, branding)
      const { said, writes } = await synced({ apply: true })
      expect(writes).toEqual([])
      return said.filter((line) => line.startsWith('the look of the billing page'))
    }
    const at = 'change it at https://dashboard.stripe.com/settings/branding'
    expect(await aboutLook({ primary_color: '#f7f7f8', secondary_color: null })).toEqual([
      `the look of the billing page has primary_color #f7f7f8 and should have #fafafa: ${at}`,
      `the look of the billing page has secondary_color none and should have #0a0a0b: ${at}`,
    ])
    expect(await aboutLook({ primary_color: '#FAFAFA', secondary_color: '#0A0A0B' })).toEqual([
      'the look of the billing page is in step',
    ])
  })

  test('makes the webhook only when it is asked to, since its secret turns payments on', async () => {
    const { stripe, synced } = accountOf()
    const { said } = await synced({ apply: true, connects: false })
    expect([stripe.products.length, stripe.meters.length, stripe.prices.length, stripe.portals.length, stripe.hooks.length]).toEqual([4, 1, 9, 1, 0])
    expect(said).toContain(`the webhook ${HOOK} is missing. Its signing secret turns payments on with the next deploy, so it is made only with --webhook`)
    expect(said).not.toContain(READ_THERE)
    expect((await synced({ apply: true })).writes).toEqual(['POST /v1/webhook_endpoints'])
    stripe.hooks[0]!.status = 'disabled'
    expect((await synced({ apply: true, connects: false })).writes).toEqual([`POST /v1/webhook_endpoints/${stripe.hooks[0]!.id}`])
  })

  test('makes no webhook for an address nobody can reach from outside', async () => {
    const { stripe, synced } = accountOf()
    const { said } = await synced({ apply: true, hook: 'http://localhost:2222/webhooks/stripe' })
    expect(stripe.hooks).toEqual([])
    expect(said).toContain('Stripe can post to a public address only, and API_URL makes it http://localhost:2222/webhooks/stripe')
  })
})

describe('the signing secret of the webhook, which Stripe tells once', () => {
  const keeper = (isHeld: boolean, works: boolean = true) => {
    const given: string[] = []
    const keep = (secret: string): boolean => {
      given.push(secret)
      return works
    }
    return { given, hookSecret: { isHeld, keep } }
  }

  test('is handed over when the webhook is made, also in place of an older one, and is said nowhere', async () => {
    for (const isHeld of [false, true]) {
      const { stripe, synced } = accountOf()
      const { given, hookSecret } = keeper(isHeld)
      const looked = await synced({ hookSecret })
      expect(looked.said).toContain(`the webhook ${HOOK} is missing`)
      expect(looked.said).not.toContain(READ_THERE)
      expect(given).toEqual([])
      const { said } = await synced({ apply: true, hookSecret })
      expect(given).toEqual([stripe.hookSecret])
      expect(said).toContain(KEPT)
      expect(said).not.toContain(READ_THERE)
      expect(said.join('\n')).not.toContain(stripe.hookSecret)
      const again = await synced({ apply: true, hookSecret: { ...hookSecret, isHeld: true } })
      expect(given).toHaveLength(1)
      expect([again.said.includes(KEPT), again.said.includes(READ_THERE)]).toEqual([false, false])
    }
  })

  test('is to be read at Stripe where it could not be kept, or where the webhook is older than the empty value', async () => {
    const { synced } = accountOf()
    const { said } = await synced({ apply: true, hookSecret: keeper(false, false).hookSecret })
    expect([said.includes(KEPT), said.includes(READ_THERE)]).toEqual([false, true])
    for (const apply of [false, true]) {
      const { given, hookSecret } = keeper(false)
      expect((await synced({ apply, hookSecret })).said).toContain(READ_THERE)
      expect(given).toEqual([])
      expect((await synced({ apply, hookSecret: keeper(true).hookSecret })).said).not.toContain(READ_THERE)
    }
  })

  test('goes from the script to envless, to the place the other values came from, and is shown nowhere', () => {
    const { hookSecret } = fakeStripe()
    const ran = (place: Record<string, string>, works: boolean = true) => {
      const folder = mkdtempSync(join(tmpdir(), 'billing-sync-'))
      const [asked, given, standIn] = ['asked', 'given', 'stand-in.ts'].map((name) => join(folder, name)) as [string, string, string]
      try {
        writeFileSync(join(folder, 'envless'), `#!/bin/sh\nprintf '%s' "$*" > '${asked}'\ncat > '${given}'\nexit ${works ? 0 : 1}\n`, { mode: 0o755 })
        writeFileSync(standIn, `import { fakeStripe } from '${join(API, 'src/testing/fake-stripe.ts')}'\nconst { fetcher, key } = fakeStripe()\nglobalThis.fetch = fetcher\nprocess.env.STRIPE_SECRET_KEY = key\n`)
        const { exitCode, stdout, stderr } = Bun.spawnSync([process.execPath, '--preload', standIn, 'scripts/billing-sync.ts', '--apply', '--webhook'], {
          cwd: API,
          env: { PATH: `${folder}:${process.env.PATH}`, API_URL: new URL(HOOK).origin, ...place },
          stdout: 'pipe',
          stderr: 'pipe',
        })
        const read = (file: string): string | null => (existsSync(file) ? readFileSync(file, 'utf8') : null)
        return { exitCode, said: `${stdout}${stderr}`, asked: read(asked), given: read(given) }
      } finally {
        rmSync(folder, { recursive: true, force: true })
      }
    }
    const place = { ENVLESS_WORKSPACE: 'acme', ENVLESS_PRODUCT: 'mail', ENVLESS_ENVIRONMENT: 'prod' }
    const done = ran(place)
    expect([done.exitCode, done.given]).toEqual([0, hookSecret])
    expect(done.asked).toBe('var set STRIPE_WEBHOOK_SECRET --stdin --project server --workspace acme --product mail --env prod')
    expect(done.said).toContain(KEPT)
    const refused = ran(place, false)
    expect([refused.exitCode, refused.given]).toEqual([0, hookSecret])
    expect(refused.said).toContain(READ_THERE)
    const byHand = ran({ ...place, ENVLESS_WORKSPACE: '' })
    expect([byHand.exitCode, byHand.asked]).toEqual([0, null])
    expect(byHand.said).toContain(READ_THERE)
    for (const { said } of [done, refused, byHand]) {
      expect(said).not.toContain(hookSecret)
      expect(said).not.toContain(FAKE_STRIPE_KEY)
    }
  })
})
