import {
  HOMEPAGE_COMPARE_MAILGUN,
  HOMEPAGE_COMPARE_PERCENT,
  HOMEPAGE_COMPARE_RESEND,
  HOMEPAGE_COMPARE_RIVALS,
  HOMEPAGE_COMPARE_SENDS,
} from '@/constants/homepage-compare'
import { HOMEPAGE_PRICE_BAR_MIN } from '@/constants/homepage-price'
import {
  homepageCompareDate,
  homepageComparedOn,
  homepageCompareVerdict,
} from '@/lib/homepage-compare'
import { homepageCount, homepageMoney } from '@/lib/homepage-pricing'
import type {
  HomepageCompared,
  HomepagePriceRival,
  HomepagePriceRow,
} from '@/types/interfaces/homepage-compare'
import {
  DASHBOARD_PLAN_ORDER,
  DASHBOARD_PLANS,
  dashboardPlanEmails,
} from '@repo/api/constants/dashboard-plans'
import { m } from '@repo/messages/paraglide/messages'

const rivalOf = (compared: HomepageCompared): HomepagePriceRival => ({
  id: compared.rival.id,
  name: compared.rival.name,
  cents: compared.billCents ?? compared.theirsCents,
  floor: compared.rival.floor,
})

export const homepagePriceRows = (): HomepagePriceRow[] =>
  DASHBOARD_PLAN_ORDER.map((id) => {
    const plan = DASHBOARD_PLANS[id]
    const emails = dashboardPlanEmails(plan)
    const lead = homepageComparedOn(HOMEPAGE_COMPARE_RESEND, plan, emails)
    return {
      id: plan.id,
      plan: plan.name,
      emails,
      contacts: lead.contacts,
      oursCents: lead.oursCents,
      saving: lead.billSaving ?? lead.saving,
      lead,
      rivals: HOMEPAGE_COMPARE_RIVALS.map((rival) =>
        rivalOf(homepageComparedOn(rival, plan, emails)),
      ),
    }
  })

export const homepagePriceBest = (rows: HomepagePriceRow[]): number =>
  Math.max(0, ...rows.filter((row) => row.oursCents > 0).map((row) => row.saving))

export const homepagePriceVerdict = (row: HomepagePriceRow): string =>
  row.oursCents > 0 && row.saving > 0
    ? m['homepage.price.less']({ percent: row.saving, rival: row.lead.rival.name })
    : homepageCompareVerdict(row.lead)

const dearerLine = (rows: HomepagePriceRow[]): string => {
  const dearer = rows.find(({ lead }) => lead.oursCents > lead.theirsCents)?.lead
  return dearer
    ? m['homepage.price.dearer']({
        rival: dearer.rival.name,
        count: homepageCount(dearer.emails),
        theirs: homepageMoney(dearer.theirsCents),
        ours: homepageMoney(dearer.oursCents),
      })
    : ''
}

export const homepagePriceNote = (rows: HomepagePriceRow[]): string =>
  [
    m['homepage.price.note']({
      rival: HOMEPAGE_COMPARE_RESEND.name,
      other: HOMEPAGE_COMPARE_MAILGUN.name,
      sends: HOMEPAGE_COMPARE_SENDS,
      date: homepageCompareDate(),
    }),
    dearerLine(rows),
    m['homepage.price.noteMore'](),
  ]
    .filter(Boolean)
    .join(' ')

export const homepagePriceMost = (row: HomepagePriceRow): number =>
  Math.max(1, row.oursCents, ...row.rivals.map((rival) => rival.cents))

export const homepagePriceShare = (cents: number, most: number): number =>
  cents > 0
    ? Math.max(HOMEPAGE_PRICE_BAR_MIN, Math.round((cents / most) * HOMEPAGE_COMPARE_PERCENT))
    : 0

export const homepagePriceAmount = (rival: HomepagePriceRival): string =>
  rival.floor
    ? m['homepage.price.from']({ amount: homepageMoney(rival.cents) })
    : homepageMoney(rival.cents)
