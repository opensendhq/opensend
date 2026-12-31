import { afterEach, describe, expect, test } from 'bun:test'
import { stripeClientOf } from '#api/lib/dashboard/stripe-read'
import { fakeStripe } from '#api/testing/fake-stripe'
import { stripeEventsRead, stripePagesOpened, stripeRehearsalActs } from '#api/testing/stripe-rehearsal'
import { stripeActPlayed } from '#api/testing/stripe-stage'
import type { StripeRehearsalAct } from '#api/types/interfaces/stripe'
import { filled, networkBack } from '#api-test/stripe-world'

afterEach(networkBack)

const rehearsal = async () => {
  const stripe = fakeStripe()
  globalThis.fetch = stripe.fetcher
  await filled(stripe)
  const client = await stripeClientOf(stripe.key)
  const asks = (_act: string, url: string): void => void stripe.pays(url)
  return { stripe, asked: { client, secretKey: stripe.key, meterId: stripe.meters[0]!.id, pollMs: 0, settleMs: 0, asks } }
}

describe('the rehearsal, on the stand-in', () => {
  test.each(stripeRehearsalActs().map((act): [string, StripeRehearsalAct] => [act.name, act]))('%s', async (_name, act) => {
    const { asked, stripe } = await rehearsal()
    const findings = await stripeActPlayed(asked, act)
    expect(findings.length).toBeGreaterThan(1)
    expect(findings.filter(({ right }) => !right)).toEqual([])
    expect(stripe.frozen).toBeNull()
    expect((await stripeEventsRead(asked)).filter(({ right }) => !right)).toEqual([])
  })

  test('opens every page of Stripe', async () => {
    const { asked, stripe } = await rehearsal()
    const findings = await stripePagesOpened(asked)
    expect(findings).toHaveLength(19)
    expect(findings.filter(({ seen }) => seen !== 'opens')).toEqual([])
    expect(stripe.customers.every(({ deleted }) => deleted)).toBe(true)
  })

  test('says what is different and puts its clock away', async () => {
    const { asked, stripe } = await rehearsal()
    for (const price of stripe.prices) price.unit_amount_decimal = String(Number(price.unit_amount_decimal) * 2)
    const findings = await stripeActPlayed(asked, stripeRehearsalActs()[0]!)
    expect(findings.some(({ right }) => right)).toBe(true)
    expect(findings.filter(({ right }) => !right).length).toBeGreaterThan(2)
    expect(stripe.frozen).toBeNull()
  })

  test('says so when a part cannot be played', async () => {
    const { asked, stripe } = await rehearsal()
    stripe.down = true
    expect(await stripeActPlayed(asked, stripeRehearsalActs()[0]!)).toMatchObject([
      { about: 'it plays to the end', right: false, seen: 'Something went wrong.' },
    ])
  })
})
