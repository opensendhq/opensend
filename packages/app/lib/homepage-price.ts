import {
  HOMEPAGE_COMPARE_PERCENT,
  HOMEPAGE_COMPARE_RESEND,
  HOMEPAGE_COMPARE_RIVALS,
} from '@/constants/homepage-compare'
import { HOMEPAGE_PRICE_BAR_MIN } from '@/constants/homepage-price'
import { homepageCompared, homepageCompareVerdict } from '@/lib/homepage-compare'
import { homepageMoney } from '@/lib/homepage-pricing'
import type {
  HomepageCompared,
  HomepagePriceRival,
  HomepagePriceRow,
} from '@/types/interfaces/homepage-compare'
import { DASHBOARD_LIMIT_IDS } from '@repo/api/constants/dashboard'
import { DASHBOARD_PLAN_ORDER, DASHBOARD_PLANS } from '@repo/api/constants/dashboard-plans'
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
    const emails = plan.limits[DASHBOARD_LIMIT_IDS.TRANSACTIONAL] ?? 0
    const lead = homepageCompared(HOMEPAGE_COMPARE_RESEND, emails)
    return {
      id: plan.id,
      plan: plan.name,
      emails,
      contacts: lead.contacts,
      oursCents: lead.oursCents,
      saving: lead.billSaving ?? lead.saving,
      lead,
      rivals: HOMEPAGE_COMPARE_RIVALS.map((rival) => rivalOf(homepageCompared(rival, emails))),
    }
  })

export const homepagePriceBest = (rows: HomepagePriceRow[]): number =>
  Math.max(0, ...rows.filter((row) => row.oursCents > 0).map((row) => row.saving))

export const homepagePriceVerdict = (row: HomepagePriceRow): string =>
  row.oursCents > 0 && row.saving > 0
    ? m['homepage.price.less']({ percent: row.saving, rival: row.lead.rival.name })
    : homepageCompareVerdict(row.lead)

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
