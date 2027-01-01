import type {
  FakeStripeCard,
  FakeStripeError,
  FakeStripeTurns,
} from '#api/types/interfaces/fake-stripe'

export const FAKE_STRIPE_PAY_URL: string = 'https://checkout.stripe.test/pay/'

export const FAKE_STRIPE_PORTAL_URL: string = 'https://billing.stripe.test/session/'

export const FAKE_STRIPE_INVOICE_URL: string = 'https://invoice.stripe.test/i/'

export const FAKE_STRIPE_INVOICE_SECRET: string = 'live_secret'

export const FAKE_STRIPE_NO_TURNS: FakeStripeTurns = { finalized_at: null, paid_at: null }

export const FAKE_STRIPE_CARD: FakeStripeCard = {
  brand: 'visa',
  display_brand: 'visa',
  last4: '4242',
  exp_month: 12,
  exp_year: 2099,
}

export const FAKE_STRIPE_RETRY_SECONDS: number = 2 * 86_400

export const FAKE_STRIPE_LEAST_CENTS: number = 50

export const FAKE_STRIPE_BRACKETS: RegExp = /[[\]]+/

export const FAKE_STRIPE_INDEX: RegExp = /^\d+$/

export const FAKE_STRIPE_ID_PAD: number = 4

export const FAKE_STRIPE_DRAFT_SECONDS: number = 3_600

export const FAKE_STRIPE_MINUTE_SECONDS: number = 60

export const FAKE_STRIPE_PROCESS_SECONDS: number = 26 * 3_600

export const FAKE_STRIPE_LAST_END: string = 'max_period_end'

export const FAKE_STRIPE_HASH: string = 'sha256'

export const FAKE_STRIPE_KEY: string = 'sk_test_stand_in'

export const FAKE_STRIPE_HOOK_SECRET: string = 'whsec_stand_in_as_long_as_a_real_one'

export const FAKE_STRIPE_FLEXIBLE: string = 'flexible'

export const FAKE_STRIPE_BAD_CARD: string = 'pm_card_chargeCustomerFail'

export const FAKE_STRIPE_DISCOUNT: string = 'di_'

export const FAKE_STRIPE_CLOCK_READY: string = 'ready'

export const FAKE_STRIPE_TEXT_MAX: number = 1_200

export const FAKE_STRIPE_COLOR: RegExp = /^#[\da-f]{6}$/i

export const FAKE_STRIPE_REPORT_OLD_S: number = 35 * 86_400

export const FAKE_STRIPE_REPORT_AHEAD_S: number = 300

export const FAKE_STRIPE_UNMANAGED: string[] = [
  'adaptive_pricing',
  'automatic_tax',
  'custom_text',
  'customer_update',
  'payment_method_types',
  'tax_id_collection',
]

export const FAKE_STRIPE_MISSING: FakeStripeError = {
  status: 404,
  type: 'invalid_request_error',
  code: 'resource_missing',
  message: 'No such object.',
}

export const FAKE_STRIPE_UNKNOWN_KEY: FakeStripeError = {
  status: 401,
  type: 'invalid_request_error',
  code: 'api_key_invalid',
  message: 'Invalid API Key provided.',
}

export const FAKE_STRIPE_REFUSED: FakeStripeError = {
  status: 400,
  type: 'invalid_request_error',
  code: 'parameter_invalid',
  message: 'This request does not fit.',
}

export const FAKE_STRIPE_TOLD_ALREADY: FakeStripeError = {
  status: 400,
  type: 'invalid_request_error',
  message: 'An event already exists with identifier',
}

export const FAKE_STRIPE_KEY_REUSED: FakeStripeError = {
  status: 400,
  type: 'idempotency_error',
  code: 'idempotency_key_in_use',
  message: 'Keys for idempotent requests can only be used with the same parameters.',
}

export const FAKE_STRIPE_NOTHING_AHEAD: FakeStripeError = {
  status: 404,
  type: 'invalid_request_error',
  code: 'invoice_upcoming_none',
  message: 'No upcoming invoices.',
}

export const FAKE_STRIPE_DECLINED: FakeStripeError = {
  status: 402,
  type: 'card_error',
  code: 'card_declined',
  message: 'Your card was declined.',
}

export const FAKE_STRIPE_BROKEN: FakeStripeError = {
  status: 503,
  type: 'api_error',
  code: 'down',
  message: 'Something went wrong.',
}
