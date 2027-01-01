import type { StripeAccountLook } from '#api/types/interfaces/stripe'
import type { FakeStripeForm } from '#api/types/types/fake-stripe'

export interface FakeStripeAsk {
  id: string
  form: FakeStripeForm
  expand: string[]
}

export interface FakeStripeCall {
  method: string
  host: string
  path: string
  form: FakeStripeForm
  key: string | null
  version: string | null
  once: string | null
}

export interface FakeStripeList {
  object: string
  data: object[]
  has_more: boolean
}

export interface FakeStripeRecurring {
  interval: string
  usage_type: string
  meter: string | null
}

export interface FakeStripePrice {
  id: string
  object: string
  active: boolean
  product: string
  currency: string
  unit_amount: number | null
  unit_amount_decimal: string
  recurring: FakeStripeRecurring
  tax_behavior: string
  lookup_key: string | null
  metadata: Record<string, string>
}

export interface FakeStripeThing {
  id: string
  object: string
  active?: boolean
  status?: string
  url?: string
  customer?: string
  metadata?: Record<string, string>
  [name: string]: unknown
}

export interface FakeStripeCustomer {
  id: string
  object: string
  created: number
  email: string | null
  name: string | null
  address: null
  metadata: Record<string, string>
  balance: number
  invoice_settings: FakeStripeInvoiceSettings
  deleted?: boolean
}

export interface FakeStripeInvoiceSettings {
  default_payment_method: string | null
}

export interface FakeStripeSwitch {
  enabled: boolean
}

export interface FakeStripeTerms {
  default_payment_method: string | null
  automatic_tax?: FakeStripeSwitch
}

export interface FakeStripeItem {
  id: string
  object: string
  price: FakeStripePrice
  quantity?: number
  current_period_start: number
  current_period_end: number
}

export interface FakeStripeItems {
  object: string
  data: FakeStripeItem[]
}

export interface FakeStripeSubscription {
  id: string
  object: string
  status: string
  customer: string
  currency: string
  created: number
  start_date: number
  billing_cycle_anchor: number
  billing_mode: FakeStripeMode
  metadata: Record<string, string>
  items: FakeStripeItems
  schedule: string | null
  latest_invoice: string | null
  default_payment_method: string | null
  discounts: string[]
  automatic_tax: FakeStripeSwitch
  managed_payments: FakeStripeSwitch | null
  cancel_at: number | null
  cancel_at_period_end: boolean
  canceled_at: number | null
  ended_at: number | null
  cancellation_details: FakeStripeEnding | null
}

export interface FakeStripeEnding {
  comment: string | null
}

export interface FakeStripeMode {
  type: string
}

export interface FakeStripeDiscount {
  coupon: string | null
  discount: string | null
  promotion_code: string | null
}

export interface FakeStripePhaseItem {
  price: string
  quantity?: number
  discounts: FakeStripeDiscount[]
}

export interface FakeStripePhase extends FakeStripeTerms {
  start_date: number
  end_date: number
  items: FakeStripePhaseItem[]
  discounts: FakeStripeDiscount[]
  metadata: Record<string, string>
  billing_cycle_anchor: string | null
}

export interface FakeStripePhaseSpan {
  start_date: number
  end_date: number
}

export interface FakeStripeSchedule {
  id: string
  object: string
  status: string
  end_behavior: string
  customer: string
  subscription: string | null
  released_subscription: string | null
  default_settings: FakeStripeTerms
  current_phase: FakeStripePhaseSpan | null
  phases: FakeStripePhase[]
}

export interface FakeStripePriceDetails {
  price: string
  product: string
}

export interface FakeStripePricing {
  price_details: FakeStripePriceDetails
}

export interface FakeStripeOff {
  amount: number
  discount: string
}

export interface FakeStripeSpan {
  start: number
  end: number
}

export interface FakeStripeLine {
  id: string
  object: string
  amount: number
  quantity: number
  period: FakeStripeSpan
  pricing: FakeStripePricing | null
  discount_amounts: FakeStripeOff[] | null
  taxes: FakeStripeTax[] | null
  metered?: FakeStripeMetered
}

export interface FakeStripeMetered {
  price: FakeStripePrice
  from: number
  to: number
}

export interface FakeStripeLines {
  object: string
  data: FakeStripeLine[]
}

export interface FakeStripeInvoiceDetails {
  subscription: string
  metadata: Record<string, string>
}

export interface FakeStripeInvoiceParent {
  subscription_details: FakeStripeInvoiceDetails
}

export interface FakeStripePaid {
  type: string
  payment_intent: string
}

export interface FakeStripePayment {
  payment: FakeStripePaid
}

export interface FakeStripePayments {
  object: string
  data: FakeStripePayment[]
}

export interface FakeStripeTurns {
  finalized_at: number | null
  paid_at: number | null
}

export interface FakeStripeTax {
  amount: number
  tax_behavior: string
}

export interface FakeStripeShown {
  currency: string
  rate: number
}

export interface FakeStripeCard {
  brand: string
  display_brand: string
  last4: string
  exp_month: number
  exp_year: number
}

export interface FakeStripeInvoice {
  id: string
  object: string
  number: string | null
  created: number
  customer: string
  currency: string
  status: string
  billing_reason: string
  attempted: boolean
  attempt_count: number
  auto_advance: boolean
  total: number
  amount_due: number
  amount_paid: number
  applied: number
  pre_payment_credit_notes_amount: number
  starting_balance: number
  ending_balance: number | null
  next_payment_attempt: number | null
  hosted_invoice_url: string | null
  status_transitions: FakeStripeTurns
  total_taxes: FakeStripeTax[] | null
  metadata: Record<string, string>
  parent: FakeStripeInvoiceParent | null
  lines: FakeStripeLines
  payments: FakeStripePayments
}

export interface FakeStripeSpan {
  start: number
  end: number
}

export interface FakeStripePending {
  id: string
  object: string
  customer: string
  amount: number
  proration: boolean
  period: FakeStripeSpan
  parent: FakeStripeInvoiceParent
  line: FakeStripeLine
}

export interface FakeStripeCharge {
  id: string
  object: string
  customer: string
  payment_intent: string
  currency: string
  amount: number
  amount_refunded: number
}

export interface FakeStripeRefund {
  id: string
  object: string
  charge: string
  currency: string
  amount: number
  status: string
}

export interface FakeStripeUse {
  identifier: string
  event_name: string
  customer: string
  value: number
  at: number
}

export interface FakeStripeEventData {
  object: object
  previous_attributes?: object
}

export interface FakeStripeEvent {
  id: string
  object: string
  type: string
  created: number
  data: FakeStripeEventData
}

export interface FakeStripePost {
  raw: string
  headers: Record<string, string>
}

export interface FakeStripeState {
  calls: FakeStripeCall[]
  products: FakeStripeThing[]
  prices: FakeStripePrice[]
  meters: FakeStripeThing[]
  hooks: FakeStripeThing[]
  portals: FakeStripeThing[]
  coupons: FakeStripeThing[]
  sessions: FakeStripeThing[]
  customers: FakeStripeCustomer[]
  subscriptions: FakeStripeSubscription[]
  schedules: FakeStripeSchedule[]
  invoices: FakeStripeInvoice[]
  pending: FakeStripePending[]
  charges: FakeStripeCharge[]
  refunded: FakeStripeRefund[]
  uses: FakeStripeUse[]
  events: FakeStripeEvent[]
  undelivered: boolean
  frozen: number | null
  declines: boolean
  asks: boolean
  givesUp: boolean
  processes: boolean
  delays: boolean
  down: boolean
  drops: string[]
  breaks: string[]
  charges_enabled: boolean
  branding: StripeAccountLook
  tax: string
  taxed: number
  shows: FakeStripeShown | null
  wallet: Record<string, FakeStripeCard>
}

export interface FakeStripeChange {
  lines: FakeStripeLine[]
  items: FakeStripeItem[]
  anchor: number
}

export interface FakeStripeKept {
  asked: string
  status: number
  text: string
}

export interface FakeStripeLife {
  seconds: () => number
  tell: (type: string, object: object, before?: object) => void
  opened: (session: FakeStripeThing) => FakeStripeSubscription
  begun: (form: FakeStripeForm, data: FakeStripeForm, items: FakeStripeForm[]) => FakeStripeSubscription
  paidNow: (invoice: FakeStripeInvoice, card: string) => void
  voided: (invoice: FakeStripeInvoice) => void
  writtenOff: (invoice: FakeStripeInvoice) => void
  inProcess: (invoiceId: string) => boolean
  asksFor: (invoiceId: string) => boolean
  slowly: (invoice: FakeStripeInvoice) => void
  triedAgain: (invoice: FakeStripeInvoice) => void
  byHand: (customer: string, amount: number, status: string) => FakeStripeInvoice
  previewed: (form: FakeStripeForm) => FakeStripeInvoice
  changed: (subscription: FakeStripeSubscription, form: FakeStripeForm) => void
  ended: (subscription: FakeStripeSubscription) => void
  endedAtOnce: (subscription: FakeStripeSubscription, form: FakeStripeForm) => void
  cancelled: (subscription: FakeStripeSubscription, form: FakeStripeForm) => void
  credited: (invoice: FakeStripeInvoice, form: FakeStripeForm) => void
  carded: (customer: FakeStripeCustomer, card: string) => void
  mailed: (customer: FakeStripeCustomer, address: string) => void
  itemAdded: (form: FakeStripeForm) => FakeStripeItem
  itemChanged: (id: string, form: FakeStripeForm) => FakeStripeItem
  itemGone: (id: string, form: FakeStripeForm) => FakeStripeItem
  scheduleMade: (form: FakeStripeForm) => FakeStripeSchedule
  scheduleChanged: (schedule: FakeStripeSchedule, form: FakeStripeForm) => void
  scheduleReleased: (schedule: FakeStripeSchedule, keepsCancel: boolean) => void
  paid: (invoice: FakeStripeInvoice) => void
  nextAt: () => number | null
  turns: () => void
}

export interface FakeStripe extends FakeStripeState {
  key: string
  hookSecret: string
  fetcher: typeof fetch
  sessionOf: (url: string) => FakeStripeThing
  pays: (url: string) => FakeStripeSubscription
  cancels: (subscriptionId: string) => void
  cuts: (subscriptionId: string) => void
  keeps: (subscriptionId: string) => void
  settles: (invoiceId: string) => void
  voids: (invoiceId: string) => void
  writesOff: (invoiceId: string) => void
  inProcess: (invoiceId: string) => boolean
  tries: (invoiceId: string) => void
  again: (invoiceId: string) => void
  swaps: (subscriptionId: string, card: string | null) => void
  expires: (card: string, month: number, year: number) => void
  tell: (type: string, object: object, before?: object) => void
  bills: (customerId: string, amount: number, status?: string) => FakeStripeInvoice
  cards: (customerId: string, card: string) => void
  gives: (subscriptionId: string, status: string) => void
  refunds: (chargeId: string, amount: number, saysBefore?: boolean) => void
  nextAt: () => number | null
  turns: () => void
  told: () => FakeStripeEvent[]
  posted: (event: object, secret?: string, at?: number) => FakeStripePost
}

export interface FakeStripeError {
  status: number
  type: string
  code?: string
  message: string
}
