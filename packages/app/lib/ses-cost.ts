import {
  SES_CENTS,
  SES_CENTS_DECIMALS,
  SES_COUNT_COMMA_GROUPS,
  SES_COUNT_FIELDS,
  SES_COUNT_FRACTIONS,
  SES_COUNT_GROUPS,
  SES_COUNT_MARKS,
  SES_COUNT_MOST,
  SES_COUNT_SCALES,
  SES_COUNT_SPACERS,
  SES_COUNT_TEXT,
  SES_COUNT_TEXT_LIMIT,
  SES_DECIMAL_COMMA,
  SES_DECIMAL_POINT,
  SES_DELIVERABILITY_TIERS,
  SES_KILOBYTES_PER_GIGABYTE,
  SES_LINE_IDS,
  SES_LOOSE_TIERS,
  SES_MAIL_MANAGER_TIERS,
  SES_MANAGED_TIERS,
  SES_NO_COUNTS,
  SES_PLAN_RULES,
  SES_RECEIPT_TIERS,
  SES_VOLUMES,
  SES_WAY_ORDER,
  SES_WAYS,
} from '@/constants/ses-cost'
import { AMAZON_SES_PRICES, SENDING_PRICES_UNIT } from '@/constants/sending-prices'
import type { SendingPriceTier } from '@/types/interfaces/sending-prices'
import type {
  SesBill,
  SesLine,
  SesTierPart,
} from '@/types/interfaces/site-tool-ses-cost-calculator'
import type {
  SesCountField,
  SesCountTexts,
  SesLineId,
  SesSwitches,
  SesUsage,
  SesWay,
} from '@/types/types/site-tool-ses-cost-calculator'
import { DASHBOARD_MONTHS_PER_YEAR } from '@repo/api/constants/dashboard-plans'
import { valuesOf } from '@repo/api/constants/sets'

const countOf = (text: string, fraction: boolean): number => {
  const groups = fraction ? SES_COUNT_COMMA_GROUPS : SES_COUNT_GROUPS
  if (groups.test(text)) return Number(text.replace(SES_COUNT_MARKS, ''))
  const [, digits = '', scale = ''] = text.match(SES_COUNT_TEXT) ?? []
  if (!digits) return Number.NaN
  const count = Number(digits.replace(SES_DECIMAL_COMMA, SES_DECIMAL_POINT))
  return Number((count * (SES_COUNT_SCALES[scale.toLowerCase()] ?? 1)).toFixed(SES_CENTS_DECIMALS))
}

export const sesCountRead = (text: string, field: SesCountField): number | null => {
  if (text.length > SES_COUNT_TEXT_LIMIT) return null
  const fraction = SES_COUNT_FRACTIONS.includes(field)
  const count = countOf(text.replace(SES_COUNT_SPACERS, ''), fraction)
  const fits = count >= 0 && count <= SES_COUNT_MOST[field]
  return fits && (fraction || Number.isInteger(count)) ? count : null
}

export const sesCountsUnread = (texts: SesCountTexts): SesCountField[] =>
  valuesOf(SES_COUNT_FIELDS).filter((field) => sesCountRead(texts[field], field) === null)

export const sesUsageOf = (texts: SesCountTexts, switches: SesSwitches): SesUsage | null => {
  const counts = { ...SES_NO_COUNTS }
  for (const field of valuesOf(SES_COUNT_FIELDS)) {
    const count = sesCountRead(texts[field], field)
    if (count === null) return null
    counts[field] = count
  }
  return { ...counts, ...switches }
}

export const sesCents = (dollars: number): number =>
  Math.round(Number((dollars * SES_CENTS).toFixed(SES_CENTS_DECIMALS)))

export const sesDollars = (dollars: number): number => sesCents(dollars) / SES_CENTS

const priced = (count: number, perThousand: number): number =>
  (count / SENDING_PRICES_UNIT) * perThousand

export const sesTierParts = (emails: number, tiers: SendingPriceTier[]): SesTierPart[] => {
  const parts: SesTierPart[] = []
  let from = 0
  for (const { upTo = Number.POSITIVE_INFINITY, perThousand } of tiers) {
    const within = Math.min(emails, upTo) - from
    if (within <= 0) break
    parts.push({ emails: within, perThousand })
    from = upTo
  }
  return parts
}

const tiered = (emails: number, tiers: SendingPriceTier[]): number =>
  sesTierParts(emails, tiers).reduce((sum, part) => sum + priced(part.emails, part.perThousand), 0)

export const sesSentTiers = (way: SesWay): SendingPriceTier[] =>
  SES_PLAN_RULES[way].price?.tiers ?? SES_LOOSE_TIERS

export const sesReceivedTiers = (way: SesWay, { mailManager }: SesUsage): SendingPriceTier[] =>
  mailManager ? (SES_PLAN_RULES[way].price?.tiers ?? SES_MAIL_MANAGER_TIERS) : SES_RECEIPT_TIERS

export const sesGigabytes = ({ sent, sentKilobytes }: SesUsage): number =>
  (sent * sentKilobytes) / SES_KILOBYTES_PER_GIGABYTE

export const sesPieces = ({ received, receivedKilobytes }: SesUsage): number =>
  (received * receivedKilobytes) / AMAZON_SES_PRICES.pieceKilobytes

export const sesPast = (count: number, allowance: number): number => Math.max(0, count - allowance)

const freeCharges = (usage: SesUsage): number => {
  const sent = Math.min(AMAZON_SES_PRICES.freeCharges, usage.sent)
  const received = usage.mailManager
    ? 0
    : Math.min(AMAZON_SES_PRICES.freeCharges - sent, usage.received)
  const looked = usage.deliverability
    ? Math.min(AMAZON_SES_PRICES.freeCharges - sent - received, usage.sent)
    : 0
  return (
    priced(sent, AMAZON_SES_PRICES.sent) +
    priced(received, AMAZON_SES_PRICES.received) +
    priced(looked, AMAZON_SES_PRICES.deliverabilityManager)
  )
}

const lineAmount = (id: SesLineId, way: SesWay, usage: SesUsage): number => {
  const { allowance } = SES_PLAN_RULES[way]
  const amounts: Record<SesLineId, () => number> = {
    plan: () => SES_PLAN_RULES[way].price?.monthly ?? 0,
    sent: () => tiered(usage.sent, sesSentTiers(way)),
    data: () => sesGigabytes(usage) * AMAZON_SES_PRICES.attachmentGigabyte,
    free: () => -freeCharges(usage),
    received: () => tiered(usage.received, sesReceivedTiers(way, usage)),
    pieces: () => priced(sesPieces(usage), AMAZON_SES_PRICES.receivedPieces),
    endpoints: () =>
      sesPast(usage.openEndpoints, allowance.endpoints) * AMAZON_SES_PRICES.mailManagerEndpoint,
    standard: () => usage.standardAddresses * AMAZON_SES_PRICES.dedicatedStandard,
    managed: () => AMAZON_SES_PRICES.dedicatedManaged + tiered(usage.sent, SES_MANAGED_TIERS),
    deliverability: () => tiered(usage.sent, SES_DELIVERABILITY_TIERS),
    'global-deliverability': () => AMAZON_SES_PRICES.globalDeliverability,
    'global-endpoints': () => priced(usage.sent, AMAZON_SES_PRICES.globalEndpoints),
    tenants: () =>
      usage.tenants * AMAZON_SES_PRICES.tenantMonthly +
      priced(usage.sent, AMAZON_SES_PRICES.tenantSent),
    'auto-validation': () => priced(usage.sent, AMAZON_SES_PRICES.validationAutomatic),
    validation: () =>
      sesPast(usage.validations, allowance.validations) * AMAZON_SES_PRICES.validation,
  }
  return amounts[id]()
}

const lineWanted = (id: SesLineId, way: SesWay, usage: SesUsage): boolean => {
  const wanted: Record<SesLineId, boolean> = {
    plan: (SES_PLAN_RULES[way].price?.monthly ?? 0) > 0,
    sent: usage.sent > 0,
    data: sesGigabytes(usage) > 0,
    free: usage.freeTier && way === SES_WAYS.NONE && freeCharges(usage) > 0,
    received: usage.received > 0,
    pieces: sesPieces(usage) > 0,
    endpoints: usage.mailManager && usage.openEndpoints > 0,
    standard: usage.standardAddresses > 0,
    managed: usage.managedAddresses,
    deliverability: usage.deliverability && usage.sent > 0,
    'global-deliverability': usage.globalDeliverability,
    'global-endpoints': usage.globalEndpoints && usage.sent > 0,
    tenants: usage.tenants > 0,
    'auto-validation': usage.autoValidation && usage.sent > 0,
    validation: usage.validations > 0,
  }
  return wanted[id]
}

const coveredAmount = (id: SesLineId, way: SesWay, usage: SesUsage): number =>
  id === SES_LINE_IDS.TENANTS
    ? sesPast(usage.tenants, SES_PLAN_RULES[way].allowance.tenants) *
      AMAZON_SES_PRICES.tenantMonthly
    : 0

const lineOf = (id: SesLineId, way: SesWay, usage: SesUsage): SesLine => {
  const amount = SES_PLAN_RULES[way].covers.includes(id)
    ? coveredAmount(id, way, usage)
    : lineAmount(id, way, usage)
  return { id, amount, covered: amount === 0 }
}

export const sesBill = (way: SesWay, usage: SesUsage): SesBill => {
  const lines = valuesOf(SES_LINE_IDS)
    .filter((id) => lineWanted(id, way, usage))
    .map((id) => lineOf(id, way, usage))
  return { way, lines, total: lines.reduce((sum, line) => sum + line.amount, 0) }
}

export const sesBills = (usage: SesUsage): SesBill[] =>
  SES_WAY_ORDER.map((way) => sesBill(way, usage))

export const sesCheapest = (bills: SesBill[]): SesWay =>
  bills.toSorted((first, second) => sesCents(first.total) - sesCents(second.total))[0]?.way ??
  SES_WAYS.NONE

export const sesPerThousand = (total: number, sent: number): number | null =>
  sent > 0 ? (total / sent) * SENDING_PRICES_UNIT : null

export const sesYear = (total: number): number => sesDollars(total) * DASHBOARD_MONTHS_PER_YEAR

export const sesVolumeStep = (sent: number): number => {
  const next = SES_VOLUMES.findIndex((volume) => volume >= sent)
  return next === -1 ? SES_VOLUMES.length - 1 : next
}
