import { APP_PATHS } from '#api/constants/app-paths'
import { DASHBOARD_LIMIT_IDS } from '#api/constants/dashboard'
import {
  DASHBOARD_NOTICE_NEAR_SHARE,
  DASHBOARD_NOTICE_RENEWAL_AHEAD_DAYS,
} from '#api/constants/dashboard-notice-marks'
import { moneyText } from '#api/constants/currency'
import {
  DASHBOARD_BILLING_EXTRA_LABEL,
  DASHBOARD_BILLING_LABEL_JOIN,
  DASHBOARD_EXTRA_EMAILS_UNIT,
  DASHBOARD_PLANS,
  DASHBOARD_SELF_HOSTED_PLAN_NAME,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS, DASHBOARD_PLAN_IDS } from '#api/constants/dashboard-sets'
import { PRODUCT_NAME } from '#api/constants/product-config'
import type { DashboardMemberNotices, DashboardPlanOffer } from '#api/types/interfaces/dashboard'
import type {
  DashboardBillingEvents,
  DashboardMemberNoticeSwitches,
  DashboardNoticeKeys,
  DashboardNoticeKinds,
  DashboardNoticeLimit,
  DashboardNoticeObjects,
  DashboardNoticeOutcomes,
  DashboardNoticeSlots,
  DashboardNoticeTabs,
  DashboardNoticeViews,
} from '#api/types/interfaces/dashboard-notices'
import type {
  DashboardSystemLetter,
  DashboardSystemLetterAction,
  DashboardSystemLetterFact,
  DashboardSystemLetterSample,
} from '#api/types/interfaces/dashboard-system-mail'
import type { DashboardLimitId } from '#api/types/types/dashboard'
import type {
  DashboardBillingEvent,
  DashboardMemberNoticeSwitch,
  DashboardNoticeKind,
} from '#api/types/types/dashboard-notices'
import type { DashboardBillingInterval } from '#api/types/types/dashboard-sets'

export const DASHBOARD_NOTICE_KINDS: DashboardNoticeKinds = {
  PLAN_STARTED: 'plan_started',
  WORKSPACE_READY: 'workspace_ready',
  PLAN_CHANGED: 'plan_changed',
  PLAN_RENEWED: 'plan_renewed',
  PLAN_CANCELLED: 'plan_cancelled',
  PLAN_KEPT: 'plan_kept',
  PLAN_PLANNED: 'plan_planned',
  PAYMENT_FAILED: 'payment_failed',
  PAYMENT_RECOVERED: 'payment_recovered',
  PLAN_ENDED: 'plan_ended',
  ACCESS_ENDED: 'access_ended',
  USAGE_NEAR: 'usage_near',
  USAGE_REACHED: 'usage_reached',
  CONTACTS_NEAR: 'contacts_near',
  CONTACTS_REACHED: 'contacts_reached',
  DOMAINS_REACHED: 'domains_reached',
  SEATS_REACHED: 'seats_reached',
  INVITATION_WITHDRAWN: 'invitation_withdrawn',
  RENEWAL_AHEAD: 'renewal_ahead',
  EXTRA_UNPAID: 'extra_unpaid',
  EXTRA_PAID: 'extra_paid',
  EXTRA_REACHED: 'extra_reached',
  INVOICE_PAID: 'invoice_paid',
  PAYMENT_CONFIRM: 'payment_confirm',
  PAYMENT_OPEN: 'payment_open',
  PAYMENT_REFUNDED: 'payment_refunded',
  CARD_EXPIRING: 'card_expiring',
  PLAN_ENDING: 'plan_ending',
  BILL_AHEAD: 'bill_ahead',
}

export const DASHBOARD_NOTICE_OUTCOMES: DashboardNoticeOutcomes = {
  WAITING: 'waiting',
  SENT: 'sent',
  PASSED: 'passed',
  GIVEN_UP: 'given_up',
}

export const DASHBOARD_MEMBER_NOTICE_SWITCHES: DashboardMemberNoticeSwitches = {
  USAGE: 'usage',
  BILLING: 'billing',
}

export const DASHBOARD_MEMBER_NOTICES_ON: DashboardMemberNotices = { usage: true, billing: true }

export const DASHBOARD_NOTICE_SWITCHED: Partial<Record<DashboardNoticeKind, DashboardMemberNoticeSwitch>> = {
  [DASHBOARD_NOTICE_KINDS.PLAN_STARTED]: DASHBOARD_MEMBER_NOTICE_SWITCHES.BILLING,
  [DASHBOARD_NOTICE_KINDS.PLAN_CHANGED]: DASHBOARD_MEMBER_NOTICE_SWITCHES.BILLING,
  [DASHBOARD_NOTICE_KINDS.PLAN_RENEWED]: DASHBOARD_MEMBER_NOTICE_SWITCHES.BILLING,
  [DASHBOARD_NOTICE_KINDS.PAYMENT_RECOVERED]: DASHBOARD_MEMBER_NOTICE_SWITCHES.BILLING,
  [DASHBOARD_NOTICE_KINDS.EXTRA_PAID]: DASHBOARD_MEMBER_NOTICE_SWITCHES.BILLING,
  [DASHBOARD_NOTICE_KINDS.INVOICE_PAID]: DASHBOARD_MEMBER_NOTICE_SWITCHES.BILLING,
  [DASHBOARD_NOTICE_KINDS.RENEWAL_AHEAD]: DASHBOARD_MEMBER_NOTICE_SWITCHES.BILLING,
  [DASHBOARD_NOTICE_KINDS.BILL_AHEAD]: DASHBOARD_MEMBER_NOTICE_SWITCHES.BILLING,
  [DASHBOARD_NOTICE_KINDS.USAGE_NEAR]: DASHBOARD_MEMBER_NOTICE_SWITCHES.USAGE,
  [DASHBOARD_NOTICE_KINDS.CONTACTS_NEAR]: DASHBOARD_MEMBER_NOTICE_SWITCHES.USAGE,
}

export const DASHBOARD_NOTICE_OBJECTS: DashboardNoticeObjects = {
  MEMBER_NOTICES: 'member_notices',
}

export const DASHBOARD_BILLING_EVENTS: DashboardBillingEvents = {
  STARTED: 'started',
  CHANGED: 'changed',
  RENEWED: 'renewed',
  CANCELLED: 'cancelled',
  KEPT: 'kept',
  PLANNED: 'planned',
  FAILED: 'failed',
  RECOVERED: 'recovered',
  ENDED: 'ended',
  OWED: 'owed',
  SETTLED: 'settled',
}

export const DASHBOARD_BILLING_NOTICES: Record<DashboardBillingEvent, DashboardNoticeKind> = {
  [DASHBOARD_BILLING_EVENTS.STARTED]: DASHBOARD_NOTICE_KINDS.PLAN_STARTED,
  [DASHBOARD_BILLING_EVENTS.CHANGED]: DASHBOARD_NOTICE_KINDS.PLAN_CHANGED,
  [DASHBOARD_BILLING_EVENTS.RENEWED]: DASHBOARD_NOTICE_KINDS.PLAN_RENEWED,
  [DASHBOARD_BILLING_EVENTS.CANCELLED]: DASHBOARD_NOTICE_KINDS.PLAN_CANCELLED,
  [DASHBOARD_BILLING_EVENTS.KEPT]: DASHBOARD_NOTICE_KINDS.PLAN_KEPT,
  [DASHBOARD_BILLING_EVENTS.PLANNED]: DASHBOARD_NOTICE_KINDS.PLAN_PLANNED,
  [DASHBOARD_BILLING_EVENTS.FAILED]: DASHBOARD_NOTICE_KINDS.PAYMENT_FAILED,
  [DASHBOARD_BILLING_EVENTS.RECOVERED]: DASHBOARD_NOTICE_KINDS.PAYMENT_RECOVERED,
  [DASHBOARD_BILLING_EVENTS.ENDED]: DASHBOARD_NOTICE_KINDS.PLAN_ENDED,
  [DASHBOARD_BILLING_EVENTS.OWED]: DASHBOARD_NOTICE_KINDS.EXTRA_UNPAID,
  [DASHBOARD_BILLING_EVENTS.SETTLED]: DASHBOARD_NOTICE_KINDS.EXTRA_PAID,
}

export const DASHBOARD_NOTICE_SLOTS: DashboardNoticeSlots = {
  WORKSPACE: 'workspace',
  PLAN: 'plan',
  PERIOD: 'period',
  DATE: 'date',
  STATE: 'state',
  TEAM: 'team',
  OWNER: 'owner',
  WHAT: 'what',
  USED: 'used',
  LIMIT: 'limit',
  NEXT: 'next',
  LINK: 'link',
  AMOUNT: 'amount',
  BY: 'by',
  LETTERS: 'letters',
  INVOICE: 'invoice',
  PAPER: 'paper',
  FOR: 'for',
  TAX: 'tax',
  TOTAL: 'total',
  CREDIT: 'credit',
  BROUGHT: 'brought',
  MOVED: 'moved',
  CHARGED: 'charged',
  DUE: 'due',
  RETRY: 'retry',
  REFUND: 'refund',
  CARD: 'card',
  RENEWS: 'renews',
  ENDS: 'ends',
  LEFT: 'left',
  WHY: 'why',
}

export const DASHBOARD_NOTICE_UNSAID: Record<string, string> = {
  [DASHBOARD_NOTICE_SLOTS.NEXT]: '',
  [DASHBOARD_NOTICE_SLOTS.ENDS]: '',
  [DASHBOARD_NOTICE_SLOTS.WHY]: '',
}

export const DASHBOARD_NOTICE_KEYS: DashboardNoticeKeys = {
  INVOICE_ID: 'invoiceId',
  AT: 'at',
}

export const DASHBOARD_NOTICE_TABS: DashboardNoticeTabs = {
  USAGE: 'usage',
  BILLING: 'billing',
}

export const DASHBOARD_NOTICE_TAB_PARAM: string = 'tab'

export const DASHBOARD_NOTICE_VIEWS: DashboardNoticeViews = {
  PAYMENTS: 'payments',
}

export const DASHBOARD_NOTICE_VIEW_PARAM: string = 'view'

export const DASHBOARD_NOTICE_ID_PREFIX: string = 'ntc'

export const DASHBOARD_NOTICE_ID_LENGTH: number = 24

export const DASHBOARD_NOTICE_MARK_JOIN: string = '\n'

export const DASHBOARD_NOTICES_PER_TICK: number = 50

export const DASHBOARD_NOTICE_LEASE_MS: number = 300_000

export const DASHBOARD_NOTICE_TICK_MS: number = 20_000

export const DASHBOARD_NOTICE_GAPS_MS: number[] = [
  DASHBOARD_NOTICE_LEASE_MS,
  1_800_000,
  7_200_000,
  21_600_000,
  54_000_000,
]

export const DASHBOARD_NOTICE_INVOICE_TRIES: number = 3

export const DASHBOARD_NOTICE_ASK_MS: number = 8_000

export const DASHBOARD_NOTICE_DAY_MS: number = 86_400_000

export const DASHBOARD_NOTICE_DATE_LOCALE: string = 'en-GB'

export const DASHBOARD_NOTICE_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
}

export const DASHBOARD_NOTICE_MONTH_FORMAT: Intl.DateTimeFormatOptions = {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
}

export const DASHBOARD_NOTICE_NUMBER_LOCALE: string = 'en-US'

export const DASHBOARD_NOTICE_CURRENCY: string = 'usd'

export const DASHBOARD_NOTICE_DATED: DashboardNoticeKind[] = [
  DASHBOARD_NOTICE_KINDS.PLAN_STARTED,
  DASHBOARD_NOTICE_KINDS.WORKSPACE_READY,
  DASHBOARD_NOTICE_KINDS.PLAN_CHANGED,
  DASHBOARD_NOTICE_KINDS.PLAN_RENEWED,
  DASHBOARD_NOTICE_KINDS.PLAN_CANCELLED,
  DASHBOARD_NOTICE_KINDS.PLAN_KEPT,
  DASHBOARD_NOTICE_KINDS.PLAN_PLANNED,
  DASHBOARD_NOTICE_KINDS.PAYMENT_RECOVERED,
]

export const DASHBOARD_NOTICE_FIRST_KINDS: DashboardNoticeKind[] = [
  DASHBOARD_NOTICE_KINDS.PLAN_STARTED,
  DASHBOARD_NOTICE_KINDS.WORKSPACE_READY,
]

export const DASHBOARD_NOTICE_TURNED: DashboardNoticeKind[] = [
  DASHBOARD_NOTICE_KINDS.PLAN_CANCELLED,
  DASHBOARD_NOTICE_KINDS.PLAN_KEPT,
  DASHBOARD_NOTICE_KINDS.PLAN_PLANNED,
]

export const DASHBOARD_NOTICE_PAID_KINDS: DashboardNoticeKind[] = [
  DASHBOARD_NOTICE_KINDS.PLAN_STARTED,
  DASHBOARD_NOTICE_KINDS.WORKSPACE_READY,
  DASHBOARD_NOTICE_KINDS.PLAN_CHANGED,
  DASHBOARD_NOTICE_KINDS.PLAN_RENEWED,
  DASHBOARD_NOTICE_KINDS.PAYMENT_RECOVERED,
]

export const DASHBOARD_NOTICE_UNPAID_KINDS: DashboardNoticeKind[] = [
  DASHBOARD_NOTICE_KINDS.PAYMENT_FAILED,
  DASHBOARD_NOTICE_KINDS.PAYMENT_CONFIRM,
  DASHBOARD_NOTICE_KINDS.EXTRA_UNPAID,
]

export const DASHBOARD_NOTICE_PAYMENTS_KINDS: DashboardNoticeKind[] = [
  DASHBOARD_NOTICE_KINDS.CARD_EXPIRING,
  DASHBOARD_NOTICE_KINDS.EXTRA_PAID,
  DASHBOARD_NOTICE_KINDS.PAYMENT_REFUNDED,
]

export const DASHBOARD_NOTICE_OPEN_KINDS: DashboardNoticeKind[] = [
  ...DASHBOARD_NOTICE_UNPAID_KINDS,
  DASHBOARD_NOTICE_KINDS.PAYMENT_OPEN,
]

export const DASHBOARD_NOTICE_RECEIPT_KINDS: DashboardNoticeKind[] = [
  ...DASHBOARD_NOTICE_PAID_KINDS,
  DASHBOARD_NOTICE_KINDS.EXTRA_PAID,
  DASHBOARD_NOTICE_KINDS.INVOICE_PAID,
]

export const DASHBOARD_NOTICE_CARD_KINDS: DashboardNoticeKind[] = [
  ...DASHBOARD_NOTICE_PAID_KINDS,
  DASHBOARD_NOTICE_KINDS.PLAN_KEPT,
]

export const DASHBOARD_NOTICE_PERIODS: Record<DashboardBillingInterval, string> = {
  [DASHBOARD_BILLING_INTERVALS.MONTH]: 'by the month',
  [DASHBOARD_BILLING_INTERVALS.YEAR]: 'by the year',
}

export const DASHBOARD_NOTICE_WHAT: Partial<Record<DashboardLimitId, string>> = {
  [DASHBOARD_LIMIT_IDS.TRANSACTIONAL]: 'emails from your app',
  [DASHBOARD_LIMIT_IDS.MARKETING]: 'emails to audiences',
}

export const DASHBOARD_NOTICE_CANCEL_FREE: string = 'the workspace goes back to the free plan.'

export const DASHBOARD_NOTICE_CANCEL_LOCKED: string =
  'the workspace is locked until a plan is paid again, or you close it.'

export const DASHBOARD_NOTICE_HOLD_FREE: string =
  'Until it is paid, the workspace has the limits of the free plan. Your teammates keep their place.'

export const DASHBOARD_NOTICE_HOLD_LOCKED: string =
  'Until it is paid, the workspace is locked: nothing is sent from it and nobody can work in it. Your teammates keep their place.'

export const DASHBOARD_NOTICE_END_COMES: string =
  'If it cannot be taken at all, the plan ends, and teammates and open invitations are removed then.'

export const DASHBOARD_NOTICE_END_NEAR: string =
  'The plan can end any day now, and teammates and open invitations are removed then.'

export const dashboardNoticeEndsAfter = (date: string): string =>
  `If it is not paid by ${date}, the plan can end any day after that, and teammates and open invitations are removed then.`

export const DASHBOARD_NOTICE_LINK_SELLS: string =
  'The payment is taken by Link, a service of Stripe. It sends a receipt of its own, with the invoice as a PDF, and on the statement of your card the payment starts with LINK.COM*.'

export const DASHBOARD_NOTICE_CANCELLATION: string = 'cancellation'

export const DASHBOARD_NOTICE_PLANNED_CHANGE: string = 'planned change'

export const DASHBOARD_NOTICE_WHY_UNPAID: string =
  'It was not paid, and nothing is due for it any more.'

export const DASHBOARD_NOTICE_WHY_OVER: string =
  'It was cancelled, and the time you paid for is over.'

export const DASHBOARD_NOTICE_WHY_EARLY: string =
  'It was ended before the time you paid for was over. If you did not ask for that, reply to this email.'

export const dashboardNoticeArrived = (workspace: string, plan: string): string =>
  `The payment for ${workspace} arrived, and it is back on the ${plan} plan.`

export const dashboardNoticeBack = (workspace: string, plan: string): string =>
  `${workspace} is back on the ${plan} plan.`

export const dashboardNoticeGoesOn = (plan: string): string =>
  `Nothing else changes: the ${plan} plan goes on.`

export const DASHBOARD_NOTICE_TAX_LATER: string = 'Tax is added on the invoice where it is due.'

export const DASHBOARD_NOTICE_EXTRAS: string = 'the extra emails'

export const DASHBOARD_NOTICE_ENDED_FREE: string =
  'The workspace is back on the free plan, with its limits.'

export const DASHBOARD_NOTICE_ENDED_LOCKED: string =
  'The workspace is locked until a plan is paid again, or you close it. You already have your free workspace, and one person has one.'

export const DASHBOARD_NOTICE_ENDED_OWES: string =
  'The payment for its last extra emails could not be taken. They stay due, and another plan can be bought once they are paid.'

export const DASHBOARD_NOTICE_OWES_PAID: string =
  'The plan itself is paid and goes on. Until the extra emails are paid too, sending stops at its limit. This payment is not tried again by itself.'

export const DASHBOARD_NOTICE_OWES_ENDED: string =
  'They were sent before the plan ended, so they are still due. Another plan can be bought once they are paid.'

export const DASHBOARD_NOTICE_SETTLED_PAID: string =
  'Sending goes on past the limit of the plan again.'

export const DASHBOARD_NOTICE_SETTLED_ENDED: string =
  'Nothing is left to pay, and a plan can be bought again.'

export const dashboardNoticeTeam = (count: number): string => {
  if (count === 0) return 'Open invitations, if there were any, were withdrawn.'
  if (count === 1) {
    return 'Its one teammate was removed and told so, and open invitations were withdrawn.'
  }
  return `Its ${count} teammates were removed and told so, and open invitations were withdrawn.`
}

export const dashboardNoticeNearStops = (limit: string, date: string): string =>
  `At ${limit}, sending them stops until the count starts again on ${date}.`

export const dashboardNoticeReachedStops = (date: string): string =>
  `Sending them has stopped, and starts again on ${date}.`

const extraPrice = (price: string): string =>
  `every ${DASHBOARD_EXTRA_EMAILS_UNIT.toLocaleString(DASHBOARD_NOTICE_NUMBER_LOCALE)} more cost ${price} before tax`

export const dashboardNoticeNearCosts = (limit: string, price: string, date: string): string =>
  `Past ${limit} nothing stops: ${extraPrice(price)}. The count starts again on ${date}.`

export const dashboardNoticeReachedCosts = (price: string, date: string): string =>
  `Nothing stops. From here on ${extraPrice(price)}, until the count starts again on ${date}.`

export const dashboardNoticeNearCapped = (
  limit: string,
  ceiling: string,
  price: string,
  date: string,
): string =>
  `Past ${limit} sending goes on: ${extraPrice(price)}. It stops at the ceiling for extra emails set under Billing, ${ceiling} a month. The count starts again on ${date}.`

export const dashboardNoticeReachedCapped = (
  ceiling: string,
  price: string,
  date: string,
): string =>
  `Sending goes on. From here on ${extraPrice(price)}. It stops at the ceiling for extra emails set under Billing, ${ceiling} a month. The count starts again on ${date}.`

export const dashboardNoticeCeilingFull = (ceiling: string): string =>
  ` The ceiling for extra emails set under Billing, ${ceiling} a month, is reached, so no email past the plan goes out until it is raised.`

export const dashboardNoticeCeilingReached = (
  workspace: string,
  ceiling: string,
  plan: string,
): string =>
  `${workspace} has reached its ceiling for extra emails this month: ${ceiling} past what its ${plan} plan includes.`

export const dashboardNoticeCeilingPassed = (
  workspace: string,
  used: string,
  ceiling: string,
  plan: string,
): string =>
  `${workspace} has more extra emails this month than its ceiling of ${ceiling}: ${used} so far, past what its ${plan} plan includes. Emails that were scheduled while there was no ceiling still leave, and they are charged.`

export const dashboardNoticeCeilingSet = (
  workspace: string,
  used: string,
  ceiling: string,
  plan: string,
): string =>
  `${workspace} now has a ceiling of ${ceiling} extra emails a month, and this month already has ${used} past what its ${plan} plan includes.`

export const DASHBOARD_NOTICE_PASSED_MARK: string = 'passed'

export const DASHBOARD_NOTICE_NO_EXTRAS: string =
  ' Extra emails are switched off for this workspace under Billing, where they can be allowed again.'

export const dashboardNoticeNextPlan = (
  plan: string,
  limit: string | null,
  what: string,
): string =>
  limit === null
    ? ` The ${plan} plan has no limit on ${what}.`
    : ` The ${plan} plan includes ${limit} ${what}.`

export const dashboardNoticePlanWaits = (plan: string): string =>
  ` The ${plan} plan is on hold and comes back once its open invoice is paid.`

export const DASHBOARD_NOTICE_SENDING_WAITS: string =
  ' Once the open invoice for extra emails is paid, sending goes on past the limit.'

export const DASHBOARD_NOTICE_LARGER_WAITS: string =
  ' A larger plan can be chosen once the open invoice for extra emails is paid.'

export const dashboardNoticeLargestPlan = (plan: string): string =>
  ` ${plan} is the largest plan. If you need more, reply to this email and we agree on an Enterprise plan.`

export const dashboardNoticeContactsNear = (limit: string): string =>
  `At ${limit}, a new contact is refused until some are removed.`

export const DASHBOARD_NOTICE_CONTACTS_FULL: string =
  'A new contact is refused until some are removed.'

export const DASHBOARD_NOTICE_DOMAINS_FULL: string =
  'Adding another domain is refused until one is removed.'

export const DASHBOARD_NOTICE_SEATS_FULL: string =
  'Inviting someone else is refused until a seat is free: remove someone, or withdraw an invitation.'

export const DASHBOARD_NOTICE_LIMIT_LEAST: number = 2

export const DASHBOARD_NOTICE_LIMITS: Partial<Record<DashboardLimitId, DashboardNoticeLimit>> = {
  [DASHBOARD_LIMIT_IDS.CONTACTS]: {
    what: 'contacts',
    near: { kind: DASHBOARD_NOTICE_KINDS.CONTACTS_NEAR, next: dashboardNoticeContactsNear },
    reached: DASHBOARD_NOTICE_KINDS.CONTACTS_REACHED,
    next: DASHBOARD_NOTICE_CONTACTS_FULL,
  },
  [DASHBOARD_LIMIT_IDS.DOMAINS]: {
    what: 'domains',
    near: null,
    reached: DASHBOARD_NOTICE_KINDS.DOMAINS_REACHED,
    next: DASHBOARD_NOTICE_DOMAINS_FULL,
  },
  [DASHBOARD_LIMIT_IDS.MEMBERS]: {
    what: 'seats',
    near: null,
    reached: DASHBOARD_NOTICE_KINDS.SEATS_REACHED,
    next: DASHBOARD_NOTICE_SEATS_FULL,
  },
}

export const dashboardNoticeTeamOf = (workspace: string): string => `the team of ${workspace}`

export const DASHBOARD_NOTICE_RENEWAL_AHEAD_MS: number =
  DASHBOARD_NOTICE_RENEWAL_AHEAD_DAYS * DASHBOARD_NOTICE_DAY_MS

export const DASHBOARD_NOTICE_ENDING_AHEAD_MS: number = 7 * DASHBOARD_NOTICE_DAY_MS

export const DASHBOARD_NOTICE_ENDING_GAP_MS: number = 3 * DASHBOARD_NOTICE_DAY_MS

export const DASHBOARD_NOTICE_BILL_AHEAD_MS: number = 3 * DASHBOARD_NOTICE_DAY_MS

export const DASHBOARD_NOTICE_BILL_LEAST_CENTS: number = 50

export const DASHBOARD_NOTICE_CARD_AHEAD_MS: number = 30 * DASHBOARD_NOTICE_DAY_MS

export const DASHBOARD_NOTICE_OWED_AFTER_MS: number[] = [
  3 * DASHBOARD_NOTICE_DAY_MS,
  6 * DASHBOARD_NOTICE_DAY_MS,
]

export const DASHBOARD_NOTICE_OPEN_AFTER_MS: number[] = [
  ...DASHBOARD_NOTICE_OWED_AFTER_MS,
  13 * DASHBOARD_NOTICE_DAY_MS,
  20 * DASHBOARD_NOTICE_DAY_MS,
  27 * DASHBOARD_NOTICE_DAY_MS,
]

export const DASHBOARD_NOTICE_MOVE_MS: number = 2 * DASHBOARD_NOTICE_DAY_MS

export const DASHBOARD_NOTICE_SOON_MS: number = 300_000

export const DASHBOARD_NOTICE_RENEWS: string = 'renews'

export const dashboardNoticeMoves = (plan: string): string => `changes to ${plan}`

export const dashboardNoticePays = (interval: DashboardBillingInterval): string =>
  `changes to payment ${DASHBOARD_NOTICE_PERIODS[interval]}`

export const dashboardNoticePaidUntil = (date: string): string => `It is paid until ${date}.`

export const DASHBOARD_NOTICE_PAYMENT_SOON: string =
  'The payment for its first period is taken in the next few hours.'

export const DASHBOARD_NOTICE_PAYMENT_COMES: string =
  'The payment for its current period is on its way.'

export const DASHBOARD_NOTICE_NEW_LIMITS: string =
  'The limits of the new plan hold from now on.'

const NOTICE_INTERVALS: Record<DashboardBillingInterval, string> = {
  [DASHBOARD_BILLING_INTERVALS.MONTH]: 'A month',
  [DASHBOARD_BILLING_INTERVALS.YEAR]: 'A year',
}

export const dashboardNoticeCosts = (
  plan: string,
  interval: DashboardBillingInterval,
  amount: string,
): string => `${NOTICE_INTERVALS[interval]} of ${plan} costs ${amount} before tax`

export const dashboardNoticeMoney = (cents: number): string =>
  moneyText(cents, DASHBOARD_NOTICE_CURRENCY)

export const dashboardNoticePlan = (plan: string): string => `the ${plan} plan`

export const dashboardNoticeCard = (brand: string, last4: string): string =>
  `${brand} ending in ${last4}`

const BILLING: string = 'Billing'

export const DASHBOARD_NOTICE_LETTERS_MEMBER: string =
  'These emails can be turned off on the profile page, under Letters.'

export const dashboardNoticeLettersOf = (workspace: string): string =>
  `This address is the billing email of ${workspace}. Its owner or an admin can change that on the Billing page.`

const TURN_OFF: string = '{{letters}}'

const ON_BILLING: string =
  'Every invoice is on the billing page. You can change or cancel the plan there at any time.'

const TEAM_GOES: string =
  'Teammates and open invitations are removed then too, since a workspace without a paid plan is for its owner alone.'

const NOT_YOU: string = 'If you did not do this, reply to this email.'

const PAY_THERE: string =
  'Open the billing page to pay it, with this card or another one.'

const OPEN_BILLING: DashboardSystemLetterAction = { label: 'Open billing', href: '{{link}}' }

const SEE_USAGE: DashboardSystemLetterAction = { label: 'See usage', href: '{{link}}' }

const PAPER: string[] = [DASHBOARD_NOTICE_SLOTS.PAPER]

const INVOICE_FACT: DashboardSystemLetterFact = {
  label: 'Invoice',
  value: '{{invoice}}',
  href: '{{paper}}',
}

const FOR_FACT: DashboardSystemLetterFact = { label: 'For', value: '{{for}}' }

const TAX_FACT: DashboardSystemLetterFact = { label: 'Tax included', value: '{{tax}}' }

const CHARGED_FACT: DashboardSystemLetterFact = { label: 'Charged', value: '{{charged}}' }

const PAID_FACTS: DashboardSystemLetterFact[] = [
  INVOICE_FACT,
  FOR_FACT,
  TAX_FACT,
  { label: 'Total', value: '{{total}}' },
  { label: 'Kept for your next invoices', value: '{{left}}' },
  { label: 'Left from an earlier invoice', value: '{{brought}}' },
  { label: 'Paid from credit', value: '{{credit}}' },
  { label: 'Moved to the next invoice', value: '{{moved}}' },
  CHARGED_FACT,
]

const CONFIRM_FACTS: DashboardSystemLetterFact[] = [
  INVOICE_FACT,
  FOR_FACT,
  TAX_FACT,
  { label: 'To pay', value: '{{due}}' },
]

const OPEN_FACTS: DashboardSystemLetterFact[] = [
  ...CONFIRM_FACTS,
  { label: 'Tried again on', value: '{{retry}}' },
]

export const DASHBOARD_NOTICE_LETTERS: Record<DashboardNoticeKind, DashboardSystemLetter> = {
  [DASHBOARD_NOTICE_KINDS.PLAN_STARTED]: {
    id: 'plan-started',
    subject: '{{workspace}} is on the {{plan}} plan',
    preview: 'Paid {{period}}, until {{date}}.',
    eyebrow: BILLING,
    title: 'You are on {{plan}}',
    lines: [
      '{{workspace}} is now on the {{plan}} plan, paid {{period}}.',
      'It is paid until {{date}} and renews by itself then.',
    ],
    facts: PAID_FACTS,
    hidden: PAPER,
    action: OPEN_BILLING,
    notes: [ON_BILLING, '{{next}}', TURN_OFF],
  },
  [DASHBOARD_NOTICE_KINDS.WORKSPACE_READY]: {
    id: 'workspace-ready',
    subject: 'Your new workspace {{workspace}} is ready',
    preview: 'It is on the {{plan}} plan, paid {{period}}.',
    eyebrow: BILLING,
    title: '{{workspace}} is ready',
    lines: [
      'Your payment arrived, and {{workspace}} was made on the {{plan}} plan, paid {{period}}.',
      'It is paid until {{date}} and renews by itself then.',
    ],
    facts: PAID_FACTS,
    hidden: PAPER,
    action: { label: 'Open the workspace', href: '{{link}}' },
    notes: [
      'It is a workspace of its own: its domains, keys, contacts and teammates are apart from those of your other workspaces.',
      '{{next}}',
    ],
  },
  [DASHBOARD_NOTICE_KINDS.PLAN_CHANGED]: {
    id: 'plan-changed',
    subject: '{{workspace}} is now on the {{plan}} plan',
    preview: 'Paid {{period}}.',
    eyebrow: BILLING,
    title: 'Your plan changed',
    lines: ['{{workspace}} is now on the {{plan}} plan, paid {{period}}.', '{{state}}'],
    facts: PAID_FACTS,
    hidden: PAPER,
    action: OPEN_BILLING,
    notes: ['If you did not make this change, reply to this email.', TURN_OFF],
  },
  [DASHBOARD_NOTICE_KINDS.PLAN_RENEWED]: {
    id: 'plan-renewed',
    subject: 'The {{plan}} plan of {{workspace}} renewed',
    preview: 'It is paid until {{date}}.',
    eyebrow: BILLING,
    title: 'Your plan renewed',
    lines: [
      'The {{plan}} plan of {{workspace}} renewed, paid {{period}}.',
      'It is now paid until {{date}}.',
    ],
    facts: PAID_FACTS,
    hidden: PAPER,
    action: OPEN_BILLING,
    notes: [ON_BILLING, TURN_OFF],
  },
  [DASHBOARD_NOTICE_KINDS.PLAN_CANCELLED]: {
    id: 'plan-cancelled',
    subject: 'The {{plan}} plan of {{workspace}} ends on {{date}}',
    preview: 'It was cancelled and runs until then.',
    eyebrow: BILLING,
    title: 'Your plan was cancelled',
    lines: [
      'The {{plan}} plan of {{workspace}} was cancelled. It runs until {{date}}, and nothing changes before then. Extra emails you send until then are still charged.',
      'On that day {{state}}',
      TEAM_GOES,
    ],
    action: { label: 'Keep the plan', href: '{{link}}' },
    notes: [
      'You can undo the cancellation from the billing page until {{date}}.',
      NOT_YOU,
      TURN_OFF,
    ],
  },
  [DASHBOARD_NOTICE_KINDS.PLAN_KEPT]: {
    id: 'plan-kept',
    subject: 'The {{plan}} plan of {{workspace}} continues',
    preview: 'The {{what}} was undone.',
    eyebrow: BILLING,
    title: 'Your plan continues',
    lines: [
      'The {{what}} of the {{plan}} plan of {{workspace}} was undone.',
      'It {{state}} on {{date}}.',
    ],
    action: OPEN_BILLING,
    notes: [NOT_YOU, TURN_OFF],
  },
  [DASHBOARD_NOTICE_KINDS.PLAN_PLANNED]: {
    id: 'plan-planned',
    subject: 'The {{plan}} plan of {{workspace}} {{state}} on {{date}}',
    preview: 'Nothing changes before then.',
    eyebrow: BILLING,
    title: 'Your plan changes on {{date}}',
    lines: [
      'The {{plan}} plan of {{workspace}} {{state}} on {{date}}. Nothing changes before then.',
      '{{amount}}, and the payment is taken that day.',
    ],
    action: OPEN_BILLING,
    notes: [
      'To keep the plan as it is, open the billing page before {{date}}.',
      'If you did not make this change, reply to this email.',
      TURN_OFF,
    ],
  },
  [DASHBOARD_NOTICE_KINDS.PAYMENT_FAILED]: {
    id: 'payment-failed',
    subject: 'The payment for {{workspace}} did not go through',
    preview: 'The {{plan}} plan is on hold until it is paid.',
    eyebrow: BILLING,
    title: 'A payment did not go through',
    lines: [
      'The payment for the {{plan}} plan of {{workspace}} could not be taken, so the plan is on hold.',
      '{{state}}',
      '{{ends}}',
      `${PAY_THERE} With most cards the payment is also tried again by itself.`,
    ],
    facts: OPEN_FACTS,
    hidden: PAPER,
    action: OPEN_BILLING,
    notes: [TURN_OFF],
  },
  [DASHBOARD_NOTICE_KINDS.PAYMENT_RECOVERED]: {
    id: 'payment-recovered',
    subject: '{{workspace}} is back on the {{plan}} plan',
    preview: '{{next}}',
    eyebrow: BILLING,
    title: 'Your plan is back',
    lines: ['{{state}}', '{{next}}'],
    facts: PAID_FACTS,
    hidden: PAPER,
    action: OPEN_BILLING,
    notes: ['Your teammates and everything in the workspace are as they were.', TURN_OFF],
  },
  [DASHBOARD_NOTICE_KINDS.PLAN_ENDED]: {
    id: 'plan-ended',
    subject: 'The {{plan}} plan of {{workspace}} has ended',
    preview: '{{state}}',
    eyebrow: BILLING,
    title: 'Your plan has ended',
    lines: ['The {{plan}} plan of {{workspace}} has ended. {{why}}', '{{state}}', '{{team}}'],
    action: OPEN_BILLING,
    notes: [
      'Everything in the workspace is kept. Paying for a plan again brings it back, and teammates can be invited again then.',
      TURN_OFF,
    ],
  },
  [DASHBOARD_NOTICE_KINDS.ACCESS_ENDED]: {
    id: 'access-ended',
    subject: 'You no longer have access to {{workspace}}',
    preview: 'Its paid plan has ended.',
    eyebrow: 'Workspace',
    title: 'Your access to {{workspace}} has ended',
    lines: [
      'The paid plan of {{workspace}} has ended, and a workspace without one is for its owner alone. So you were removed from it.',
      'If it gets a plan again, {{owner}} can invite you back.',
    ],
    notes: [`Your ${PRODUCT_NAME} account is still yours, with a workspace of your own.`],
  },
  [DASHBOARD_NOTICE_KINDS.USAGE_NEAR]: {
    id: 'usage-near',
    subject: '{{workspace}} has used {{used}} of {{limit}} {{what}} this month',
    preview: '{{next}}',
    eyebrow: 'Usage',
    title: 'Close to the limit of this month',
    lines: [
      '{{workspace}} has used {{used}} of {{limit}} {{what}} this month. Its {{plan}} plan includes {{limit}}.',
      '{{next}}',
    ],
    action: SEE_USAGE,
    notes: [
      'You get this email once a month for each kind of email, when four fifths are used.',
      TURN_OFF,
    ],
  },
  [DASHBOARD_NOTICE_KINDS.USAGE_REACHED]: {
    id: 'usage-reached',
    subject: '{{workspace}} has used all {{limit}} {{what}} of this month',
    preview: '{{next}}',
    eyebrow: 'Usage',
    title: 'The limit of this month is reached',
    lines: [
      '{{workspace}} has used all {{limit}} {{what}} that its {{plan}} plan includes this month.',
      '{{next}}',
    ],
    action: SEE_USAGE,
    notes: ['You get this email once a month for each kind of email.'],
  },
  [DASHBOARD_NOTICE_KINDS.EXTRA_REACHED]: {
    id: 'extra-reached',
    subject: '{{workspace}} has reached its ceiling for extra emails',
    preview: 'Sending past the plan has stopped until {{date}}.',
    eyebrow: 'Usage',
    title: 'The ceiling for extra emails is reached',
    lines: [
      '{{next}}',
      'Every email the plan does not include is refused from here on, until the count starts again on {{date}}. To go on before that, raise the ceiling under Billing.',
    ],
    action: OPEN_BILLING,
    notes: [
      'You get this email when a ceiling is reached, or is set at or below what the month already has, once a month for each ceiling, and once more when emails scheduled earlier take the month past it.',
    ],
  },
  [DASHBOARD_NOTICE_KINDS.CONTACTS_NEAR]: {
    id: 'contacts-near',
    subject: '{{workspace}} has {{used}} of {{limit}} contacts',
    preview: '{{next}}',
    eyebrow: 'Usage',
    title: 'Close to the contact limit',
    lines: ['{{workspace}} has {{used}} contacts. Its {{plan}} plan holds {{limit}}.', '{{next}}'],
    action: SEE_USAGE,
    notes: [
      'You get this email when four fifths of the contacts are used, and again only after the count has gone below that and back.',
      TURN_OFF,
    ],
  },
  [DASHBOARD_NOTICE_KINDS.CONTACTS_REACHED]: {
    id: 'contacts-reached',
    subject: '{{workspace}} has all {{limit}} contacts its plan holds',
    preview: '{{next}}',
    eyebrow: 'Usage',
    title: 'The contact limit is reached',
    lines: ['{{workspace}} has {{limit}} contacts, all that its {{plan}} plan holds.', '{{next}}'],
    action: SEE_USAGE,
    notes: [
      'You get this email when the last contact the plan holds is added, and again only after some were removed and the limit was reached once more.',
    ],
  },
  [DASHBOARD_NOTICE_KINDS.DOMAINS_REACHED]: {
    id: 'domains-reached',
    subject: '{{workspace}} has all {{limit}} domains its plan includes',
    preview: '{{next}}',
    eyebrow: 'Usage',
    title: 'The domain limit is reached',
    lines: [
      '{{workspace}} now has {{limit}} domains, all that its {{plan}} plan includes.',
      '{{next}}',
    ],
    action: SEE_USAGE,
    notes: ['You get this email when the last domain the plan includes is added.'],
  },
  [DASHBOARD_NOTICE_KINDS.SEATS_REACHED]: {
    id: 'seats-reached',
    subject: 'Every seat of {{workspace}} is taken',
    preview: '{{next}}',
    eyebrow: 'Usage',
    title: 'Every seat is taken',
    lines: [
      'All {{limit}} seats that the {{plan}} plan of {{workspace}} includes are taken, by its people and its open invitations.',
      '{{next}}',
    ],
    action: SEE_USAGE,
    notes: ['An open invitation holds a seat until it is accepted or withdrawn.'],
  },
  [DASHBOARD_NOTICE_KINDS.INVITATION_WITHDRAWN]: {
    id: 'invitation-withdrawn',
    subject: 'Your invitation to {{workspace}} was withdrawn',
    preview: 'Nothing else changed.',
    eyebrow: 'Workspace',
    title: 'Your invitation was withdrawn',
    lines: [
      'The invitation to join {{workspace}} was withdrawn by {{by}}, so it no longer lets you in.',
      'Nothing else changed, and there is nothing you need to do.',
    ],
    notes: ['If you think it was a mistake, ask {{by}} to invite you again.'],
  },
  [DASHBOARD_NOTICE_KINDS.RENEWAL_AHEAD]: {
    id: 'renewal-ahead',
    subject: 'The {{plan}} plan of {{workspace}} {{state}} on {{date}}',
    preview: '{{amount}}.',
    eyebrow: BILLING,
    title: 'Your plan {{state}} in a week',
    lines: [
      'The {{plan}} plan of {{workspace}}, paid by the year, {{state}} by itself on {{date}}.',
      '{{amount}}, and the payment is taken that day.',
    ],
    action: OPEN_BILLING,
    notes: [
      'To change the plan, the period or the card, or to cancel, open the billing page before {{date}}.',
      TURN_OFF,
    ],
  },
  [DASHBOARD_NOTICE_KINDS.EXTRA_UNPAID]: {
    id: 'extra-unpaid',
    subject: 'The extra emails of {{workspace}} are not paid',
    preview: 'The payment could not be taken.',
    eyebrow: BILLING,
    title: 'Extra emails are not paid',
    lines: [
      'The payment for the extra emails of {{workspace}} could not be taken.',
      '{{state}}',
    ],
    facts: OPEN_FACTS,
    hidden: PAPER,
    action: OPEN_BILLING,
    notes: [PAY_THERE, TURN_OFF],
  },
  [DASHBOARD_NOTICE_KINDS.EXTRA_PAID]: {
    id: 'extra-paid',
    subject: 'The extra emails of {{workspace}} are settled',
    preview: '{{state}}',
    eyebrow: BILLING,
    title: 'Invoice settled',
    lines: [
      'The invoice for the extra emails of {{workspace}} is settled.',
      '{{state}}',
    ],
    facts: PAID_FACTS,
    hidden: PAPER,
    action: OPEN_BILLING,
    notes: ['Every invoice is on the billing page.', TURN_OFF],
  },
  [DASHBOARD_NOTICE_KINDS.INVOICE_PAID]: {
    id: 'invoice-paid',
    subject: 'Invoice {{invoice}} of {{workspace}} is paid',
    preview: '{{total}}, paid in full.',
    eyebrow: BILLING,
    title: 'Your invoice is paid',
    lines: ['Invoice {{invoice}} of {{workspace}} is paid. Thank you.'],
    facts: PAID_FACTS,
    hidden: PAPER,
    action: { label: 'See the invoice', href: '{{paper}}' },
    notes: ['Every invoice is on the billing page.', TURN_OFF],
  },
  [DASHBOARD_NOTICE_KINDS.PAYMENT_CONFIRM]: {
    id: 'payment-confirm',
    subject: 'Your bank asks you to confirm the payment for {{workspace}}',
    preview: 'It is not paid until you approve it.',
    eyebrow: BILLING,
    title: 'Confirm your payment',
    lines: [
      'The payment for {{what}} of {{workspace}} is not done yet: your bank asks you to approve it yourself.',
      '{{state}}',
      '{{ends}}',
      'Open the invoice, and approve the payment there. Stripe takes our payments, so it may open on a page of theirs.',
    ],
    facts: CONFIRM_FACTS,
    hidden: PAPER,
    action: { label: 'Confirm the payment', href: '{{paper}}' },
    notes: [
      'Your bank asks this to keep your card safe. Nothing is charged twice.',
      'You can also pay with another card from the billing page.',
      TURN_OFF,
    ],
  },
  [DASHBOARD_NOTICE_KINDS.PAYMENT_OPEN]: {
    id: 'payment-open',
    subject: 'The payment for {{what}} of {{workspace}} is still open',
    preview: '{{state}}',
    eyebrow: BILLING,
    title: 'A payment is still open',
    lines: [
      'The payment for {{what}} of {{workspace}} has not arrived yet.',
      '{{state}}',
      '{{ends}}',
      `${PAY_THERE} If your bank asks you to approve the payment, you do that there too.`,
    ],
    facts: OPEN_FACTS,
    hidden: PAPER,
    action: OPEN_BILLING,
    notes: [TURN_OFF],
  },
  [DASHBOARD_NOTICE_KINDS.PAYMENT_REFUNDED]: {
    id: 'payment-refunded',
    subject: 'You get {{refund}} back for {{workspace}}',
    preview: 'It goes back the way you paid.',
    eyebrow: BILLING,
    title: 'Your refund is on its way',
    lines: [
      '{{refund}} of a payment for {{workspace}} was paid back.',
      'It goes back to the card or the account you paid with. Most banks show it within ten working days.',
      '{{state}}',
    ],
    facts: [
      INVOICE_FACT,
      FOR_FACT,
      { label: 'Invoice total', value: '{{total}}' },
      CHARGED_FACT,
      { label: 'Paid back', value: '{{refund}}' },
    ],
    hidden: PAPER,
    action: OPEN_BILLING,
    notes: ['If you have a question about it, reply to this email.', TURN_OFF],
  },
  [DASHBOARD_NOTICE_KINDS.CARD_EXPIRING]: {
    id: 'card-expiring',
    subject: 'The card that pays for {{workspace}} expires soon',
    preview: 'Add a new one before the next payment.',
    eyebrow: BILLING,
    title: 'Your card expires soon',
    lines: [
      'The card that pays for the {{plan}} plan of {{workspace}} expires soon.',
      'Add a new one on the billing page, so that the next payment goes through and nothing stops.',
    ],
    facts: [
      { label: 'Card', value: '{{card}}' },
      { label: 'Valid until the end of', value: '{{date}}' },
      { label: 'Plan paid until', value: '{{renews}}' },
    ],
    hidden: [DASHBOARD_NOTICE_SLOTS.CARD],
    action: { label: 'Change the card', href: '{{link}}' },
    notes: [
      'Your card is kept at Stripe. We read only its brand, its last four digits and this date.',
      TURN_OFF,
    ],
  },
  [DASHBOARD_NOTICE_KINDS.PLAN_ENDING]: {
    id: 'plan-ending',
    subject: 'The {{plan}} plan of {{workspace}} ends in a week',
    preview: 'It was cancelled and runs until {{date}}.',
    eyebrow: BILLING,
    title: 'Your plan ends in a week',
    lines: [
      'The {{plan}} plan of {{workspace}} was cancelled and ends on {{date}}. Extra emails you send until then are still charged.',
      'On that day {{state}}',
      TEAM_GOES,
    ],
    action: { label: 'Keep the plan', href: '{{link}}' },
    notes: ['If you want it to end, there is nothing you need to do.', TURN_OFF],
  },
  [DASHBOARD_NOTICE_KINDS.BILL_AHEAD]: {
    id: 'bill-ahead',
    subject: 'The next invoice of {{workspace}} has extra emails on it',
    preview: '{{total}} so far, on {{date}}.',
    eyebrow: BILLING,
    title: 'Extra emails on your next invoice',
    lines: [
      '{{workspace}} sent more than its {{plan}} plan includes, so its next invoice has extra emails on it.',
      'It is made on {{date}}, and the payment is taken that day. Extra emails sent until then are added.',
    ],
    facts: [FOR_FACT, TAX_FACT, { label: 'Total so far', value: '{{total}}' }],
    action: SEE_USAGE,
    notes: ['{{next}}', TURN_OFF],
  },
}

const SAMPLE_BILLING: string = `https://example.com${APP_PATHS.DASHBOARD_SETTINGS}?tab=billing`

const SAMPLE_USAGE: string = `https://example.com${APP_PATHS.DASHBOARD_SETTINGS}?tab=usage`

const SAMPLE_FREE: DashboardPlanOffer = DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.FREE]

const SAMPLE_STARTER: DashboardPlanOffer = DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.STARTER]

const SAMPLE_PRO: DashboardPlanOffer = DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.PRO]

const SAMPLE_RESET: string = '1 January 2027'

const SAMPLE_CEILING: string = '10,000'

const SAMPLE_SERVER_LIMIT: number = 5

const sampleCount = (value: number | undefined): string =>
  (value ?? 0).toLocaleString(DASHBOARD_NOTICE_NUMBER_LOCALE)

const sampleShare = (value: number | undefined): string =>
  sampleCount((value ?? 0) * DASHBOARD_NOTICE_NEAR_SHARE)

const SAMPLE_WHAT: string = DASHBOARD_NOTICE_WHAT[DASHBOARD_LIMIT_IDS.TRANSACTIONAL] ?? ''

const SAMPLE_FREE_EMAILS: string = sampleCount(SAMPLE_FREE.limits[DASHBOARD_LIMIT_IDS.TRANSACTIONAL])

const SAMPLE_STARTER_EMAILS: string = sampleCount(
  SAMPLE_STARTER.limits[DASHBOARD_LIMIT_IDS.TRANSACTIONAL],
)

const SAMPLE_PRO_EMAILS: string = sampleCount(SAMPLE_PRO.limits[DASHBOARD_LIMIT_IDS.TRANSACTIONAL])

const SAMPLE_FREE_CONTACTS: string = sampleCount(SAMPLE_FREE.limits[DASHBOARD_LIMIT_IDS.CONTACTS])

const SAMPLE_STARTER_CONTACTS: string = sampleCount(
  SAMPLE_STARTER.limits[DASHBOARD_LIMIT_IDS.CONTACTS],
)

const SAMPLE_MAX: DashboardPlanOffer = DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.MAX]

const SAMPLE_MAX_EMAILS: string = sampleCount(SAMPLE_MAX.limits[DASHBOARD_LIMIT_IDS.TRANSACTIONAL])

const SAMPLE_PRO_CONTACTS: string = sampleCount(SAMPLE_PRO.limits[DASHBOARD_LIMIT_IDS.CONTACTS])

const SAMPLE_PLAN: Record<string, string> = {
  workspace: 'Acme',
  plan: 'Pro',
  period: 'by the month',
  date: '10 January 2027',
  link: SAMPLE_BILLING,
  letters: '',
}

const SAMPLE_SWITCHED: Record<string, string> = {
  ...SAMPLE_PLAN,
  letters: DASHBOARD_NOTICE_LETTERS_MEMBER,
}

const SAMPLE_PAID: Record<string, string> = {
  invoice: 'KL7QH2-0004',
  paper: 'https://example.com/invoice',
  for: SAMPLE_PRO.name,
  tax: '$11.40',
  total: '$71.40',
}

const SAMPLE_OPEN: Record<string, string> = {
  invoice: 'KL7QH2-0005',
  paper: 'https://example.com/invoice',
  for: SAMPLE_PRO.name,
  tax: '$11.40',
  due: '$71.40',
  retry: '13 January 2027',
  state: DASHBOARD_NOTICE_HOLD_FREE,
  ends: dashboardNoticeEndsAfter('16 January 2027'),
}

const SAMPLE_EXTRAS: Record<string, string> = {
  invoice: 'KL7QH2-0006',
  paper: 'https://example.com/invoice',
  for: DASHBOARD_BILLING_EXTRA_LABEL,
  tax: '$0.86',
}

export const DASHBOARD_NOTICE_LETTER_SAMPLES: DashboardSystemLetterSample[] = [
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_STARTED],
    values: { ...SAMPLE_SWITCHED, ...SAMPLE_PAID, next: DASHBOARD_NOTICE_LINK_SELLS },
    label: 'Plan started',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.WORKSPACE_READY],
    values: {
      ...SAMPLE_PLAN,
      ...SAMPLE_PAID,
      workspace: 'Acme Labs',
      link: `https://example.com${APP_PATHS.DASHBOARD}`,
      next: DASHBOARD_NOTICE_LINK_SELLS,
    },
    label: 'New workspace ready',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_CHANGED],
    values: {
      ...SAMPLE_SWITCHED,
      ...SAMPLE_PAID,
      plan: 'Max',
      period: 'by the year',
      for: 'Max',
      tax: '$370.50',
      total: '$2,320.50',
      credit: '$20.50',
      charged: '$2,300.00',
      state: `${dashboardNoticePaidUntil('10 December 2027')} ${DASHBOARD_NOTICE_NEW_LIMITS}`,
    },
    label: 'Plan changed',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_RENEWED],
    values: { ...SAMPLE_SWITCHED, ...SAMPLE_PAID },
    label: 'Plan renewed',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_CANCELLED],
    values: { ...SAMPLE_PLAN, state: DASHBOARD_NOTICE_CANCEL_FREE },
    label: 'Plan cancelled',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_KEPT],
    values: {
      ...SAMPLE_PLAN,
      what: DASHBOARD_NOTICE_CANCELLATION,
      state: DASHBOARD_NOTICE_RENEWS,
    },
    label: 'Cancellation undone',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_PLANNED],
    values: {
      ...SAMPLE_PLAN,
      state: dashboardNoticeMoves(SAMPLE_STARTER.name),
      amount: dashboardNoticeCosts(
        SAMPLE_STARTER.name,
        DASHBOARD_BILLING_INTERVALS.MONTH,
        dashboardNoticeMoney(SAMPLE_STARTER.priceCents),
      ),
    },
    label: 'Smaller plan ahead',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PAYMENT_FAILED],
    values: { ...SAMPLE_PLAN, ...SAMPLE_OPEN },
    label: 'Payment failed',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PAYMENT_RECOVERED],
    values: {
      ...SAMPLE_SWITCHED,
      ...SAMPLE_PAID,
      state: dashboardNoticeArrived('Acme', SAMPLE_PRO.name),
      next: dashboardNoticePaidUntil(SAMPLE_SWITCHED.date),
    },
    label: 'Payment received',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_ENDED],
    values: {
      ...SAMPLE_PLAN,
      why: DASHBOARD_NOTICE_WHY_OVER,
      state: DASHBOARD_NOTICE_ENDED_LOCKED,
      team: dashboardNoticeTeam(2),
    },
    label: 'Plan ended',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.ACCESS_ENDED],
    values: { workspace: 'Acme', owner: 'Ada Lovelace' },
    label: 'Access ended',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.USAGE_NEAR],
    values: {
      workspace: 'Acme',
      plan: SAMPLE_PRO.name,
      what: SAMPLE_WHAT,
      used: sampleShare(SAMPLE_PRO.limits[DASHBOARD_LIMIT_IDS.TRANSACTIONAL]),
      limit: SAMPLE_PRO_EMAILS,
      next: `${dashboardNoticeNearCosts(SAMPLE_PRO_EMAILS, dashboardNoticeMoney(SAMPLE_PRO.extraEmailCents ?? 0), SAMPLE_RESET)}${dashboardNoticeNextPlan(SAMPLE_MAX.name, SAMPLE_MAX_EMAILS, SAMPLE_WHAT)}`,
      link: SAMPLE_USAGE,
      letters: DASHBOARD_NOTICE_LETTERS_MEMBER,
    },
    label: 'Close to a limit',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.USAGE_REACHED],
    values: {
      workspace: 'Acme',
      plan: SAMPLE_FREE.name,
      what: SAMPLE_WHAT,
      limit: SAMPLE_FREE_EMAILS,
      next: `${dashboardNoticeReachedStops(SAMPLE_RESET)}${dashboardNoticeNextPlan(SAMPLE_STARTER.name, SAMPLE_STARTER_EMAILS, SAMPLE_WHAT)}`,
      link: SAMPLE_USAGE,
    },
    label: 'Limit reached',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.EXTRA_REACHED],
    values: {
      workspace: 'Acme',
      plan: SAMPLE_PRO.name,
      next: dashboardNoticeCeilingReached('Acme', SAMPLE_CEILING, SAMPLE_PRO.name),
      date: SAMPLE_RESET,
      link: SAMPLE_BILLING,
    },
    label: 'Ceiling for extra emails reached',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.CONTACTS_NEAR],
    values: {
      workspace: 'Acme',
      plan: SAMPLE_STARTER.name,
      used: sampleShare(SAMPLE_STARTER.limits[DASHBOARD_LIMIT_IDS.CONTACTS]),
      limit: SAMPLE_STARTER_CONTACTS,
      next: `${dashboardNoticeContactsNear(SAMPLE_STARTER_CONTACTS)}${dashboardNoticeNextPlan(SAMPLE_PRO.name, SAMPLE_PRO_CONTACTS, 'contacts')}`,
      link: SAMPLE_USAGE,
      letters: DASHBOARD_NOTICE_LETTERS_MEMBER,
    },
    label: 'Close to the contact limit',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.CONTACTS_REACHED],
    values: {
      workspace: 'Acme',
      plan: SAMPLE_FREE.name,
      limit: SAMPLE_FREE_CONTACTS,
      next: `${DASHBOARD_NOTICE_CONTACTS_FULL}${dashboardNoticeNextPlan(SAMPLE_STARTER.name, SAMPLE_STARTER_CONTACTS, 'contacts')}`,
      link: SAMPLE_USAGE,
    },
    label: 'Contact limit reached',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.DOMAINS_REACHED],
    values: {
      workspace: 'Acme',
      plan: DASHBOARD_SELF_HOSTED_PLAN_NAME,
      limit: sampleCount(SAMPLE_SERVER_LIMIT),
      next: DASHBOARD_NOTICE_DOMAINS_FULL,
      link: SAMPLE_USAGE,
    },
    label: 'Domain limit reached',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.SEATS_REACHED],
    values: {
      workspace: 'Acme',
      plan: DASHBOARD_SELF_HOSTED_PLAN_NAME,
      limit: sampleCount(SAMPLE_SERVER_LIMIT),
      next: DASHBOARD_NOTICE_SEATS_FULL,
      link: SAMPLE_USAGE,
    },
    label: 'Every seat taken',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.INVITATION_WITHDRAWN],
    values: { workspace: 'Acme', by: 'Ada Lovelace' },
    label: 'Invitation withdrawn',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.RENEWAL_AHEAD],
    values: {
      ...SAMPLE_SWITCHED,
      plan: SAMPLE_PRO.name,
      state: DASHBOARD_NOTICE_RENEWS,
      amount: dashboardNoticeCosts(
        SAMPLE_PRO.name,
        DASHBOARD_BILLING_INTERVALS.YEAR,
        dashboardNoticeMoney(SAMPLE_PRO.yearlyPriceCents),
      ),
    },
    label: 'Renewal in a week',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.EXTRA_UNPAID],
    values: {
      ...SAMPLE_PLAN,
      ...SAMPLE_EXTRAS,
      due: '$5.36',
      state: DASHBOARD_NOTICE_OWES_PAID,
    },
    label: 'Extra emails unpaid',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.EXTRA_PAID],
    values: {
      ...SAMPLE_SWITCHED,
      ...SAMPLE_EXTRAS,
      total: '$5.36',
      state: DASHBOARD_NOTICE_SETTLED_PAID,
    },
    label: 'Extra emails settled',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.INVOICE_PAID],
    values: { ...SAMPLE_SWITCHED, ...SAMPLE_EXTRAS, total: '$5.36' },
    label: 'Invoice paid',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PAYMENT_CONFIRM],
    values: {
      ...SAMPLE_PLAN,
      ...SAMPLE_OPEN,
      what: dashboardNoticePlan(SAMPLE_PRO.name),
    },
    label: 'Payment to confirm',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PAYMENT_OPEN],
    values: {
      ...SAMPLE_PLAN,
      ...SAMPLE_OPEN,
      what: dashboardNoticePlan(SAMPLE_PRO.name),
    },
    label: 'Payment still open',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PAYMENT_REFUNDED],
    values: {
      ...SAMPLE_PLAN,
      ...SAMPLE_PAID,
      refund: '$71.40',
      state: dashboardNoticeGoesOn(SAMPLE_PRO.name),
    },
    label: 'Payment refunded',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.CARD_EXPIRING],
    values: {
      ...SAMPLE_PLAN,
      card: dashboardNoticeCard('Visa', '4242'),
      date: 'January 2027',
      renews: '10 February 2027',
    },
    label: 'Card expires soon',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.PLAN_ENDING],
    values: { ...SAMPLE_PLAN, state: DASHBOARD_NOTICE_CANCEL_FREE },
    label: 'Plan ends in a week',
  },
  {
    letter: DASHBOARD_NOTICE_LETTERS[DASHBOARD_NOTICE_KINDS.BILL_AHEAD],
    values: {
      ...SAMPLE_SWITCHED,
      link: SAMPLE_USAGE,
      for: [SAMPLE_PRO.name, DASHBOARD_BILLING_EXTRA_LABEL].join(DASHBOARD_BILLING_LABEL_JOIN),
      tax: '$12.26',
      total: '$76.76',
      next: '',
    },
    label: 'Extra emails on the next invoice',
  },
]
