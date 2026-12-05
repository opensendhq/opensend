import {
  HOMEPAGE_COMPARE_DATE_FORMAT,
  HOMEPAGE_COMPARE_PERCENT,
  HOMEPAGE_COMPARE_READ_ON,
  HOMEPAGE_COMPARE_UNIT,
} from '@/constants/homepage-compare'
import { homepageCount, homepageMoney } from '@/lib/homepage-pricing'
import type { HomepageCompared, HomepageRival } from '@/types/interfaces/homepage-compare'
import { DASHBOARD_LIMIT_IDS } from '@repo/api/constants/dashboard'
import { dashboardPlanCostCents, dashboardPlanFor } from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { getLocale } from '@repo/messages/paraglide/runtime'

export const homepageRivalEmailCents = (rival: HomepageRival, emails: number): number => {
  if (emails <= rival.freeEmails) return 0
  return Math.min(
    ...rival.options.map(
      (option) =>
        option.cents +
        Math.ceil(Math.max(0, emails - option.emails) / HOMEPAGE_COMPARE_UNIT) * option.extraCents,
    ),
  )
}

export const homepageRivalContactsCents = (rival: HomepageRival, contacts: number): number | null => {
  if (rival.contacts.length === 0) return null
  if (contacts <= rival.freeContacts) return 0
  return rival.contacts.find((tier) => tier.contacts >= contacts)?.cents ?? null
}

const savingOf = (ours: number, theirs: number): number =>
  theirs > ours ? Math.round(((theirs - ours) / theirs) * HOMEPAGE_COMPARE_PERCENT) : 0

export const homepageCompared = (rival: HomepageRival, emails: number): HomepageCompared => {
  const month = DASHBOARD_BILLING_INTERVALS.MONTH
  const plan = dashboardPlanFor(month, emails)
  const oursCents = dashboardPlanCostCents(plan, month, emails)
  const theirsCents = homepageRivalEmailCents(rival, emails)
  const contacts = plan.limits[DASHBOARD_LIMIT_IDS.CONTACTS] ?? 0
  const marketingCents = homepageRivalContactsCents(rival, contacts)
  const billCents = marketingCents === null ? null : theirsCents + marketingCents
  return {
    rival,
    emails,
    oursCents,
    theirsCents,
    saving: savingOf(oursCents, theirsCents),
    contacts,
    marketingCents,
    billCents,
    billSaving: billCents === null ? null : savingOf(oursCents, billCents),
  }
}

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
    ? verdictOf(compared.oursCents, compared.billCents ?? 0, compared.billSaving ?? 0)
    : verdictOf(compared.oursCents, compared.theirsCents, compared.saving)

export const homepageCompareBasis = (compared: HomepageCompared): string => {
  const shared = {
    rival: compared.rival.name,
    count: homepageCount(compared.emails),
    ours: homepageMoney(compared.oursCents),
  }
  if (wholeBill(compared)) {
    return m['homepage.pricing.compareBill']({
      ...shared,
      contacts: homepageCount(compared.contacts),
      theirs: homepageMoney(compared.billCents ?? 0),
    })
  }
  return compared.rival.floor
    ? m['homepage.pricing.compareFloor']({ ...shared, theirs: homepageMoney(compared.theirsCents) })
    : m['homepage.pricing.compareEmails']({ ...shared, theirs: homepageMoney(compared.theirsCents) })
}

export const homepageCompareAside = (compared: HomepageCompared): string =>
  wholeBill(compared)
    ? m['homepage.pricing.compareAlone']({
        theirs: homepageMoney(compared.theirsCents),
        ours: homepageMoney(compared.oursCents),
      })
    : ''

export const homepageCompareDate = (): string =>
  new Intl.DateTimeFormat(getLocale(), HOMEPAGE_COMPARE_DATE_FORMAT).format(
    new Date(HOMEPAGE_COMPARE_READ_ON),
  )
