import {
  HOMEPAGE_COMPARE_CONTACTS,
  HOMEPAGE_COMPARE_DATE_FORMAT,
  HOMEPAGE_COMPARE_LARGE,
  HOMEPAGE_COMPARE_OURS_ID,
  HOMEPAGE_COMPARE_PERCENT,
  HOMEPAGE_COMPARE_READ_ON,
  HOMEPAGE_COMPARE_SENDS,
  HOMEPAGE_COMPARE_SMALL,
  HOMEPAGE_COMPARE_TABLE,
  HOMEPAGE_COMPARE_UNIT,
} from '@/constants/homepage-compare'
import { homepageCount, homepageMoney } from '@/lib/homepage-pricing'
import type {
  HomepageCompared,
  HomepageRival,
  HomepageRivalCell,
  HomepageRivalLine,
  HomepageRivalOption,
} from '@/types/interfaces/homepage-compare'
import { DASHBOARD_LIMIT_IDS } from '@repo/api/constants/dashboard'
import { dashboardPlanCostCents, dashboardPlanFor } from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '@repo/api/constants/dashboard-sets'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import type { DashboardPlanOffer } from '@repo/api/types/interfaces/dashboard'
import { m } from '@repo/messages/paraglide/messages'
import { getLocale } from '@repo/messages/paraglide/runtime'

const optionCents = (option: HomepageRivalOption, emails: number): number => {
  const past = Math.ceil(Math.max(0, emails - option.emails) / HOMEPAGE_COMPARE_UNIT)
  if (past === 0) return option.cents
  return option.extraCents === null ? Number.POSITIVE_INFINITY : option.cents + past * option.extraCents
}

export const homepageRivalEmailCents = (rival: HomepageRival, emails: number): number => {
  if (emails <= rival.freeEmails) return 0
  return Math.min(...rival.options.map((option) => optionCents(option, emails)))
}

export const homepageRivalContactsCents = (rival: HomepageRival, contacts: number): number | null => {
  if (rival.contactsIncluded) return 0
  if (rival.contacts.length === 0) return null
  if (contacts <= rival.freeContacts) return 0
  return rival.contacts.find((tier) => tier.contacts >= contacts)?.cents ?? null
}

const savingOf = (ours: number, theirs: number): number =>
  theirs > ours ? Math.round(((theirs - ours) / theirs) * HOMEPAGE_COMPARE_PERCENT) : 0

const contactsReached = (plan: DashboardPlanOffer, emails: number): number =>
  Math.min(
    Math.floor(emails / HOMEPAGE_COMPARE_SENDS),
    plan.limits[DASHBOARD_LIMIT_IDS.CONTACTS] ?? Number.POSITIVE_INFINITY,
  )

const costOf = (plan: DashboardPlanOffer, emails: number, marketing: number = 0): number =>
  dashboardPlanCostCents(plan, DASHBOARD_BILLING_INTERVALS.MONTH, emails, marketing)

const comparedOf = (
  rival: HomepageRival,
  plan: DashboardPlanOffer,
  emails: number,
  oursCents: number,
): HomepageCompared => {
  const oursBillCents = costOf(plan, emails, emails)
  const theirsCents = homepageRivalEmailCents(rival, emails)
  const contacts = contactsReached(plan, emails)
  const marketingCents = homepageRivalContactsCents(rival, contacts)
  const billCents = marketingCents === null ? null : theirsCents + marketingCents
  return {
    rival,
    emails,
    oursCents,
    oursBillCents,
    theirsCents,
    saving: savingOf(oursCents, theirsCents),
    contacts,
    marketingCents,
    billCents,
    billSaving: billCents === null ? null : savingOf(oursBillCents, billCents),
  }
}

export const homepageComparedOn = (
  rival: HomepageRival,
  plan: DashboardPlanOffer,
  emails: number,
): HomepageCompared => comparedOf(rival, plan, emails, costOf(plan, emails))

export const homepageComparedAt = (
  rival: HomepageRival,
  sizes: readonly number[],
): HomepageCompared[] =>
  sizes.flatMap((emails) => {
    const alone = dashboardPlanFor(emails)
    const both = dashboardPlanFor(emails, DASHBOARD_BILLING_INTERVALS.MONTH, emails)
    return alone && both ? [comparedOf(rival, both, emails, costOf(alone, emails))] : []
  })

const wholeBill = (compared: HomepageCompared): boolean =>
  compared.billCents !== null && compared.marketingCents !== null && compared.marketingCents > 0

const verdictOf = (ours: number, theirs: number, saving: number): string => {
  if (ours === 0 && theirs === 0) return m['homepage.pricing.compareBothFree']()
  if (ours === 0) return m['homepage.pricing.compareFree']()
  if (saving > 0) return m['homepage.pricing.compareLess']({ percent: saving })
  if (ours === theirs) return m['homepage.pricing.compareSame']()
  return m['homepage.pricing.compareMore']({ amount: homepageMoney(ours - theirs) })
}

export const homepageCompareVerdict = (compared: HomepageCompared): string =>
  wholeBill(compared)
    ? verdictOf(compared.oursBillCents, compared.billCents ?? 0, compared.billSaving ?? 0)
    : verdictOf(compared.oursCents, compared.theirsCents, compared.saving)

export const homepageCompareDate = (): string =>
  new Intl.DateTimeFormat(getLocale(), HOMEPAGE_COMPARE_DATE_FORMAT).format(
    new Date(HOMEPAGE_COMPARE_READ_ON),
  )

const oursCentsFor = (emails: number): number | null => {
  const plan = dashboardPlanFor(emails)
  return plan ? costOf(plan, emails) : null
}

const rivalCell = (rival: HomepageRival, emails: number, contacts: number | null): HomepageRivalCell => {
  const emailCents = homepageRivalEmailCents(rival, emails)
  const listCents = contacts === null ? 0 : homepageRivalContactsCents(rival, contacts)
  const known = Number.isFinite(emailCents)
  return {
    cents: known ? emailCents + (listCents ?? 0) : null,
    lists: contacts === null || listCents !== null,
  }
}

export const homepageRivalLines = (): HomepageRivalLine[] => [
  {
    id: HOMEPAGE_COMPARE_OURS_ID,
    name: PRODUCT_NAME,
    mark: null,
    source: null,
    small: { cents: oursCentsFor(HOMEPAGE_COMPARE_SMALL), lists: true },
    large: { cents: oursCentsFor(HOMEPAGE_COMPARE_LARGE), lists: true },
  },
  ...HOMEPAGE_COMPARE_TABLE.map((rival) => ({
    id: rival.id,
    name: rival.name,
    mark: rival.mark,
    source: rival.source,
    listsSource: rival.listsSource ?? null,
    small: rivalCell(rival, HOMEPAGE_COMPARE_SMALL, null),
    large: rivalCell(rival, HOMEPAGE_COMPARE_LARGE, HOMEPAGE_COMPARE_CONTACTS),
  })),
]

export const homepageRivalCellText = (cell: HomepageRivalCell): string => {
  if (cell.cents === null) return m['homepage.pricing.rivalsUnknown']()
  return cell.lists
    ? homepageMoney(cell.cents)
    : m['homepage.pricing.rivalsNoLists']({ price: homepageMoney(cell.cents) })
}

export const homepageRivalHead = (): string[] => [
  m['homepage.pricing.rivalsHead'](),
  m['homepage.pricing.rivalsSmall']({ count: homepageCount(HOMEPAGE_COMPARE_SMALL) }),
  m['homepage.pricing.rivalsLarge']({
    count: homepageCount(HOMEPAGE_COMPARE_LARGE),
    contacts: homepageCount(HOMEPAGE_COMPARE_CONTACTS),
  }),
]

export const homepageRivalRows = (lines: readonly HomepageRivalLine[]): string[][] =>
  lines.map((line) => [line.name, homepageRivalCellText(line.small), homepageRivalCellText(line.large)])
