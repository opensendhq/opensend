import { AMAZON_SES_PRICES } from '@/constants/sending-prices'
import {
  SES_DELIVERABILITY_TIERS,
  SES_GIGABYTES_FORMAT,
  SES_LINE_IDS,
  SES_LINE_TITLES,
  SES_MANAGED_LISTED_TO,
  SES_MANAGED_TIERS,
  SES_PART_JOIN,
  SES_PLAN_RULES,
  SES_WAYS,
} from '@/constants/ses-cost'
import { SITE_TOOL_FINDING_KINDS } from '@/constants/site-tools'
import { homepageCount } from '@/lib/homepage-pricing'
import {
  sesBill,
  sesCents,
  sesDollars,
  sesGigabytes,
  sesPast,
  sesPieces,
  sesReceivedTiers,
  sesSentTiers,
  sesTierParts,
} from '@/lib/ses-cost'
import { sendingBill, sendingPrice } from '@/lib/sending-prices'
import type { SendingPriceTier } from '@/types/interfaces/sending-prices'
import type { SiteToolFinding } from '@/types/interfaces/site-tools'
import type { SesBill, SesLine } from '@/types/interfaces/site-tool-ses-cost-calculator'
import type { SesLineId, SesUsage, SesWay } from '@/types/types/site-tool-ses-cost-calculator'
import { m } from '@repo/messages/paraglide/messages'
import { getLocale } from '@repo/messages/paraglide/runtime'

export const sesPlanName = (way: SesWay): string => SES_PLAN_RULES[way].price?.name ?? ''

export const sesWayName = (way: SesWay): string =>
  way === SES_WAYS.NONE ? m['site.tools.sesCostCalculator.wayNone']() : sesPlanName(way)

export const sesLineTitle = (id: SesLineId): string => SES_LINE_TITLES[id]()

const part = (count: number, price: number): string =>
  m['site.tools.sesCostCalculator.sumPart']({
    count: homepageCount(Math.round(count)),
    price: sendingPrice(price),
  })

const partsOf = (emails: number, tiers: SendingPriceTier[]): string =>
  sesTierParts(emails, tiers)
    .map((tier) => part(tier.emails, tier.perThousand))
    .join(SES_PART_JOIN)

const perThousand = (parts: string): string =>
  m['site.tools.sesCostCalculator.sumPerThousand']({ parts })

const past = (count: number, held: number, price: number): string =>
  held > 0
    ? m['site.tools.sesCostCalculator.sumPast']({
        count: homepageCount(sesPast(count, held)),
        held: homepageCount(held),
        price: sendingPrice(price),
      })
    : part(count, price)

const tenantsSum = (way: SesWay, usage: SesUsage): string => {
  const held = SES_PLAN_RULES[way].allowance.tenants
  return held > 0
    ? past(usage.tenants, held, AMAZON_SES_PRICES.tenantMonthly)
    : m['site.tools.sesCostCalculator.sumTenants']({
        tenants: homepageCount(usage.tenants),
        price: sendingPrice(AMAZON_SES_PRICES.tenantMonthly),
        count: homepageCount(usage.sent),
        each: sendingPrice(AMAZON_SES_PRICES.tenantSent),
      })
}

export const sesLineSum = ({ id, covered }: SesLine, way: SesWay, usage: SesUsage): string => {
  if (covered) return m['site.tools.sesCostCalculator.covered']()
  const { allowance } = SES_PLAN_RULES[way]
  const sums: Record<SesLineId, () => string> = {
    plan: () => m['site.tools.sesCostCalculator.sumPlan'](),
    sent: () => perThousand(partsOf(usage.sent, sesSentTiers(way))),
    data: () =>
      m['site.tools.sesCostCalculator.sumData']({
        size: new Intl.NumberFormat(getLocale(), SES_GIGABYTES_FORMAT).format(sesGigabytes(usage)),
        price: sendingPrice(AMAZON_SES_PRICES.attachmentGigabyte),
      }),
    free: () =>
      m['site.tools.sesCostCalculator.sumFree']({
        count: homepageCount(AMAZON_SES_PRICES.freeCharges),
      }),
    received: () => perThousand(partsOf(usage.received, sesReceivedTiers(way, usage))),
    pieces: () => perThousand(part(sesPieces(usage), AMAZON_SES_PRICES.receivedPieces)),
    endpoints: () =>
      past(usage.openEndpoints, allowance.endpoints, AMAZON_SES_PRICES.mailManagerEndpoint),
    standard: () => part(usage.standardAddresses, AMAZON_SES_PRICES.dedicatedStandard),
    managed: () =>
      usage.sent > 0
        ? m['site.tools.sesCostCalculator.sumManaged']({
            fee: sendingPrice(AMAZON_SES_PRICES.dedicatedManaged),
            parts: partsOf(usage.sent, SES_MANAGED_TIERS),
          })
        : part(1, AMAZON_SES_PRICES.dedicatedManaged),
    deliverability: () => perThousand(partsOf(usage.sent, SES_DELIVERABILITY_TIERS)),
    'global-deliverability': () => m['site.tools.sesCostCalculator.sumGlobalDeliverability'](),
    'global-endpoints': () => perThousand(part(usage.sent, AMAZON_SES_PRICES.globalEndpoints)),
    tenants: () => tenantsSum(way, usage),
    'auto-validation': () => perThousand(part(usage.sent, AMAZON_SES_PRICES.validationAutomatic)),
    validation: () => past(usage.validations, allowance.validations, AMAZON_SES_PRICES.validation),
  }
  return sums[id]()
}

export const sesAmount = (dollars: number): string => sendingBill(sesDollars(dollars))

export const sesVerdict = ({ way, total }: SesBill, cheapest: SesBill): string => {
  const plan = sesPlanName(way)
  if (sesCents(total) === sesCents(cheapest.total)) {
    return way === SES_WAYS.NONE
      ? m['site.tools.sesCostCalculator.leastNone']()
      : m['site.tools.sesCostCalculator.leastPlan']({ plan })
  }
  const saving = {
    cheapest:
      cheapest.way === SES_WAYS.NONE
        ? m['site.tools.sesCostCalculator.cheapestNone']()
        : m['site.tools.sesCostCalculator.cheapestPlan']({ plan: sesPlanName(cheapest.way) }),
    amount: sesAmount(total - cheapest.total),
  }
  return way === SES_WAYS.NONE
    ? m['site.tools.sesCostCalculator.moreNone'](saving)
    : m['site.tools.sesCostCalculator.morePlan']({ ...saving, plan })
}

const noteIf = (shown: boolean, note: SiteToolFinding): SiteToolFinding[] => (shown ? [note] : [])

export const sesNotes = (bill: SesBill, least: SesBill, usage: SesUsage): SiteToolFinding[] => {
  const { INFO } = SITE_TOOL_FINDING_KINDS
  const start = sesBill(SES_WAYS.ESSENTIALS, usage)
  return [
    ...noteIf(least.way === SES_WAYS.NONE && usage.sent > 0, {
      id: 'start',
      kind: INFO,
      title: m['site.tools.sesCostCalculator.noteStartTitle'](),
      line: m['site.tools.sesCostCalculator.noteStartLine']({ price: sesAmount(start.total) }),
    }),
    ...noteIf(usage.freeTier && bill.way !== SES_WAYS.NONE, {
      id: 'free',
      kind: INFO,
      title: m['site.tools.sesCostCalculator.noteFreeTitle'](),
      line: m['site.tools.sesCostCalculator.noteFreeLine'](),
    }),
    ...noteIf(
      usage.managedAddresses &&
        usage.sent > SES_MANAGED_LISTED_TO &&
        !SES_PLAN_RULES[bill.way].covers.includes(SES_LINE_IDS.MANAGED),
      {
        id: 'managed',
        kind: INFO,
        title: m['site.tools.sesCostCalculator.noteManagedTitle'](),
        line: m['site.tools.sesCostCalculator.noteManagedLine']({
          count: homepageCount(SES_MANAGED_LISTED_TO),
        }),
      },
    ),
    ...noteIf(usage.globalDeliverability && bill.way === SES_WAYS.PRO, {
      id: 'pro',
      kind: INFO,
      title: m['site.tools.sesCostCalculator.noteProTitle'](),
      line: m['site.tools.sesCostCalculator.noteProLine'](),
    }),
    ...noteIf(!usage.freeTier, {
      id: 'credits',
      kind: INFO,
      title: m['site.tools.sesCostCalculator.noteCreditsTitle'](),
      line: m['site.tools.sesCostCalculator.noteCreditsLine']({
        amount: sendingPrice(AMAZON_SES_PRICES.credits),
      }),
    }),
    {
      id: 'ec2',
      kind: INFO,
      title: m['site.tools.sesCostCalculator.noteEc2Title'](),
      line: m['site.tools.sesCostCalculator.noteEc2Line'](),
    },
  ]
}
