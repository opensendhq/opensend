import {
  FAKE_STRIPE_BROKEN,
  FAKE_STRIPE_CARD,
  FAKE_STRIPE_HASH,
  FAKE_STRIPE_HOOK_SECRET,
  FAKE_STRIPE_ID_PAD,
  FAKE_STRIPE_KEY,
  FAKE_STRIPE_KEY_REUSED,
  FAKE_STRIPE_LAST_END,
  FAKE_STRIPE_MISSING,
  FAKE_STRIPE_UNKNOWN_KEY,
} from '#api/constants/fake-stripe'
import { PATH_PARAM } from '#api/constants/paths'
import {
  STRIPE_EVENTS,
  STRIPE_INVOICE_STATUSES,
  STRIPE_REPLAYED_HEADER,
  STRIPE_SIGNATURE_HEADER,
  STRIPE_SUBSCRIPTION_STATUSES,
} from '#api/constants/stripe'
import { STRIPE_ACCOUNT_LOOK } from '#api/constants/stripe-sync'
import { fakeStripeForm, formTexts } from '#api/testing/fake-stripe-form'
import { FakeStripeFault, fakeStripeLife, found } from '#api/testing/fake-stripe-life'
import { fakeStripeRoutes } from '#api/testing/fake-stripe-routes'
import type {
  FakeStripe,
  FakeStripeCall,
  FakeStripeError,
  FakeStripeEvent,
  FakeStripeInvoice,
  FakeStripeKept,
  FakeStripeState,
  FakeStripeSubscription,
} from '#api/types/interfaces/fake-stripe'
import { createHmac, randomUUID } from 'node:crypto'

const answered = ({ status, text }: FakeStripeKept, again: boolean = false): Response =>
  new Response(text, {
    status,
    headers: {
      'content-type': 'application/json',
      'stripe-should-retry': 'false',
      ...(again ? { [STRIPE_REPLAYED_HEADER]: 'true' } : {}),
    },
  })

const faultOf = ({ status, type, code, message }: FakeStripeError): Omit<FakeStripeKept, 'asked'> => ({
  status,
  text: JSON.stringify({ error: { type, code, message } }),
})

const taken = (list: string[], name: string): boolean => {
  const at = list.indexOf(name)
  if (at >= 0) list.splice(at, 1)
  return at >= 0
}

const idIn = (pattern: string, path: string): string | null => {
  const match = new RegExp(`^${pattern.replace(PATH_PARAM, '([^/]+)')}$`).exec(path)
  return match ? decodeURIComponent(match[1] ?? '') : null
}

export const fakeStripe = (time: () => number = Date.now): FakeStripe => {
  const state: FakeStripeState = {
    calls: [],
    products: [],
    prices: [],
    meters: [],
    hooks: [],
    portals: [],
    coupons: [],
    sessions: [],
    customers: [],
    subscriptions: [],
    schedules: [],
    invoices: [],
    pending: [],
    charges: [],
    refunded: [],
    uses: [],
    events: [],
    undelivered: false,
    frozen: null,
    declines: false,
    asks: false,
    givesUp: false,
    processes: false,
    delays: false,
    down: false,
    drops: [],
    breaks: [],
    charges_enabled: true,
    branding: { ...STRIPE_ACCOUNT_LOOK },
    tax: 'active',
    taxed: 0,
    shows: null,
    wallet: {},
  }
  const now = (): number => (state.frozen === null ? time() : state.frozen * 1000)
  const kept = new Map<string, FakeStripeKept>()
  let serial = 0
  let toldUntil = 0
  const next = (prefix: string): string => {
    serial += 1
    return `${prefix}_${String(serial).padStart(FAKE_STRIPE_ID_PAD, '0')}`
  }
  const secretKey = `${FAKE_STRIPE_KEY}_${randomUUID()}`
  const life = fakeStripeLife(state, now, next)
  const routes = fakeStripeRoutes(state, life, next)

  const worked = ({ method, path, form, key }: FakeStripeCall): Omit<FakeStripeKept, 'asked'> => {
    if (key !== secretKey) return faultOf(FAKE_STRIPE_UNKNOWN_KEY)
    for (const [verb, pattern, answer] of routes) {
      const id = verb === method ? idIn(pattern, path) : null
      if (id === null) continue
      try {
        const body = answer({ id, form, expand: formTexts(form.expand) })
        return { status: 200, text: JSON.stringify(body) }
      } catch (cause) {
        if (cause instanceof FakeStripeFault) return faultOf(cause.fault)
        throw cause
      }
    }
    return faultOf(FAKE_STRIPE_MISSING)
  }

  const fetcher = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const request = new Request(input, init)
    const url = new URL(request.url)
    const text = await request.text()
    const once = request.headers.get('idempotency-key')
    const call: FakeStripeCall = {
      method: request.method,
      host: url.host,
      path: url.pathname,
      form: fakeStripeForm(new URLSearchParams(text || url.search)),
      key: request.headers.get('authorization')?.replace('Bearer ', '') ?? null,
      version: request.headers.get('stripe-version'),
      once,
    }
    state.calls.push(call)
    if (state.down) return answered({ asked: '', ...faultOf(FAKE_STRIPE_BROKEN) })
    const asked = [call.method, call.path, text].join(' ')
    const before = once ? kept.get(once) : undefined
    if (before && before.asked !== asked) {
      return answered({ asked, ...faultOf(FAKE_STRIPE_KEY_REUSED) })
    }
    const name = `${call.method} ${call.path}`
    const done = before ?? { asked, ...worked(call) }
    const answer =
      !before && taken(state.breaks, name) ? { asked, ...faultOf(FAKE_STRIPE_BROKEN) } : done
    if (once) kept.set(once, answer)
    if (taken(state.drops, name)) throw new TypeError('fetch failed')
    return answered(answer, before !== undefined)
  }

  const subscriptionIn = (id: string): FakeStripeSubscription =>
    found(state.subscriptions.find((subscription) => subscription.id === id))

  const invoiceIn = (id: string): FakeStripeInvoice =>
    found(state.invoices.find((invoice) => invoice.id === id))

  const helpers: Omit<FakeStripe, keyof FakeStripeState> = {
    key: secretKey,
    hookSecret: FAKE_STRIPE_HOOK_SECRET,
    fetcher: Object.assign(fetcher, { preconnect: () => undefined }),
    sessionOf: (url) => found(state.sessions.find((session) => session.url === url)),
    pays: (url) => life.opened(found(state.sessions.find((session) => session.url === url))),
    cancels: (id) => life.cancelled(subscriptionIn(id), { cancel_at: FAKE_STRIPE_LAST_END }),
    cuts: (id) => life.cancelled(subscriptionIn(id), { cancel_at_period_end: 'true' }),
    keeps: (id) => life.cancelled(subscriptionIn(id), { cancel_at: '' }),
    settles: (id) => life.paid(invoiceIn(id)),
    voids: (id) => life.voided(invoiceIn(id)),
    writesOff: (id) => life.writtenOff(invoiceIn(id)),
    inProcess: life.inProcess,
    tries: (id) => life.slowly(invoiceIn(id)),
    again: (id) => life.triedAgain(invoiceIn(id)),
    expires: (card, exp_month, exp_year) => {
      state.wallet[card] = { ...FAKE_STRIPE_CARD, ...state.wallet[card], exp_month, exp_year }
    },
    tell: life.tell,
    bills: (id, amount, status = STRIPE_INVOICE_STATUSES.OPEN) => life.byHand(id, amount, status),
    cards: (id, card) => life.carded(found(state.customers.find((held) => held.id === id)), card),
    swaps: (id, card) => {
      const subscription = subscriptionIn(id)
      const { default_payment_method } = subscription
      subscription.default_payment_method = card
      life.tell(STRIPE_EVENTS.CUSTOMER_SUBSCRIPTION_UPDATED, subscription, { default_payment_method })
    },
    gives: (id, status) => {
      const subscription = subscriptionIn(id)
      if (status === STRIPE_SUBSCRIPTION_STATUSES.CANCELED) {
        life.ended(subscription)
        return
      }
      subscription.status = status
      life.tell(STRIPE_EVENTS.CUSTOMER_SUBSCRIPTION_UPDATED, subscription)
    },
    refunds: (id, amount, saysBefore = true) => {
      const charge = found(state.charges.find((held) => held.id === id))
      const { amount_refunded, currency } = charge
      charge.amount_refunded += amount
      state.refunded.push({
        id: `re_${state.refunded.length + 1}`,
        object: 'refund',
        charge: id,
        currency,
        amount,
        status: 'succeeded',
      })
      life.tell(STRIPE_EVENTS.CHARGE_REFUNDED, charge, saysBefore ? { amount_refunded } : undefined)
    },
    nextAt: () => {
      const at = life.nextAt()
      return at === null ? null : at * 1000
    },
    turns: life.turns,
    told: () => {
      const fresh: FakeStripeEvent[] = state.events.slice(toldUntil)
      toldUntil = state.events.length
      return fresh
    },
    posted: (event, secret = FAKE_STRIPE_HOOK_SECRET, at = now()) => {
      const raw = JSON.stringify(event)
      const seconds = Math.floor(at / 1000)
      const signature = createHmac(FAKE_STRIPE_HASH, secret).update(`${seconds}.${raw}`).digest('hex')
      return {
        raw,
        headers: {
          'content-type': 'application/json',
          [STRIPE_SIGNATURE_HEADER]: `t=${seconds},v1=${signature}`,
        },
      }
    },
  }
  return Object.assign(state, helpers)
}
