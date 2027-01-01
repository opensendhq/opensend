import { BLOG_LINKS } from '@/constants/blog-links'
import {
  AMAZON_SES_DELIVERABILITY_TIERS,
  AMAZON_SES_MANAGED_TIERS,
  AMAZON_SES_PLAN_INCLUDES,
  AMAZON_SES_PLAN_PRICES,
  AMAZON_SES_PLANS_SINCE,
  AMAZON_SES_PRICE_LIST_DAY,
  AMAZON_SES_PRICES,
  SENDING_PRICES_READ_ON,
} from '@/constants/sending-prices'
import {
  SES_COUNT_FIELDS,
  SES_NO_COUNTS,
  SES_NO_SWITCHES,
  SES_PLAN_RULES,
  SES_SWITCH_FIELDS,
  SES_WAYS,
} from '@/constants/ses-cost'
import { SITE_TOOL_IDS } from '@/constants/site-tools'
import { dashboardLongDay } from '@/lib/dashboard-format'
import { homepageCount } from '@/lib/homepage-pricing'
import { sendingPrice } from '@/lib/sending-prices'
import { sesBill } from '@/lib/ses-cost'
import { sesAmount } from '@/lib/ses-cost-text'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { AmazonSesPlanPrice, SendingPriceTier } from '@/types/interfaces/sending-prices'
import type { SiteToolCopy } from '@/types/interfaces/site-tools'
import type {
  SesCountFace,
  SesSwitchFace,
  SesWayFace,
} from '@/types/interfaces/site-tool-ses-cost-calculator'
import type { SesWay } from '@/types/types/site-tool-ses-cost-calculator'
import {
  Files,
  Buildings,
  ClockCounterClockwise,
  Columns,
  CurrencyDollar,
  EnvelopeSimple,
  Gauge,
  HardDrives,
  ListChecks,
  LockKeyOpen,
  Plugs,
  Receipt,
  Rocket,
  Plant,
  ToggleRight,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const SES_ANSWER_VOLUME: number = 100_000

const readOn = (): string => dashboardLongDay(SENDING_PRICES_READ_ON)

const firstPrice = (plan: AmazonSesPlanPrice): string =>
  sendingPrice(plan.tiers[0]?.perThousand ?? 0)

const firstTier = (tiers: SendingPriceTier[]): string => homepageCount(tiers[0]?.upTo ?? 0)

const volumeBill = (way: SesWay): string =>
  sesAmount(sesBill(way, { ...SES_NO_COUNTS, ...SES_NO_SWITCHES, sent: SES_ANSWER_VOLUME }).total)

export const SES_COST_STEPS: HomepageFact[] = [
  {
    id: 'volume',
    icon: EnvelopeSimple,
    title: () => m['site.tools.sesCostCalculator.stepVolumeTitle'](),
    line: () => m['site.tools.sesCostCalculator.stepVolumeLine'](),
  },
  {
    id: 'add',
    icon: ToggleRight,
    title: () => m['site.tools.sesCostCalculator.stepAddTitle'](),
    line: () => m['site.tools.sesCostCalculator.stepAddLine'](),
  },
  {
    id: 'compare',
    icon: Columns,
    title: () => m['site.tools.sesCostCalculator.stepCompareTitle'](),
    line: () => m['site.tools.sesCostCalculator.stepCompareLine'](),
  },
  {
    id: 'read',
    icon: ListChecks,
    title: () => m['site.tools.sesCostCalculator.stepReadTitle'](),
    line: () => m['site.tools.sesCostCalculator.stepReadLine'](),
  },
]

export const SES_COST_LEFT_OUT: HomepageFact[] = [
  {
    id: 'sandbox',
    icon: LockKeyOpen,
    title: () => m['site.tools.sesCostCalculator.leftSandboxTitle'](),
    line: () => m['site.tools.sesCostCalculator.leftSandboxLine'](),
  },
  {
    id: 'history',
    icon: ClockCounterClockwise,
    title: () => m['site.tools.sesCostCalculator.leftHistoryTitle'](),
    line: () => m['site.tools.sesCostCalculator.leftHistoryLine'](),
  },
  {
    id: 'templates',
    icon: Files,
    title: () => m['site.tools.sesCostCalculator.leftTemplatesTitle'](),
    line: () => m['site.tools.sesCostCalculator.leftTemplatesLine'](),
  },
  {
    id: 'services',
    icon: Plugs,
    title: () => m['site.tools.sesCostCalculator.leftServicesTitle'](),
    line: () => m['site.tools.sesCostCalculator.leftServicesLine'](),
  },
]

export const SES_WAY_FACES: SesWayFace[] = [
  {
    way: SES_WAYS.NONE,
    icon: Receipt,
    label: () => m['site.tools.sesCostCalculator.wayNoneShort'](),
  },
  {
    way: SES_WAYS.ESSENTIALS,
    icon: Plant,
    label: () => m['site.tools.sesCostCalculator.wayEssentials'](),
  },
  {
    way: SES_WAYS.PRO,
    icon: Rocket,
    label: () => m['site.tools.sesCostCalculator.wayPro'](),
  },
  {
    way: SES_WAYS.ENTERPRISE,
    icon: Buildings,
    label: () => m['site.tools.sesCostCalculator.wayEnterprise'](),
  },
]

export const SES_SENT_FACE: SesCountFace = {
  id: SES_COUNT_FIELDS.SENT,
  label: () => m['site.tools.sesCostCalculator.sent'](),
  hint: () => m['site.tools.sesCostCalculator.sentHint'](),
  placeholder: () => m['site.tools.sesCostCalculator.sentPlaceholder'](),
}

export const SES_SENT_SIZE_FACE: SesCountFace = {
  id: SES_COUNT_FIELDS.SENT_KILOBYTES,
  label: () => m['site.tools.sesCostCalculator.sentKilobytes'](),
  hint: () => m['site.tools.sesCostCalculator.sentKilobytesHint'](),
  placeholder: () => m['site.tools.sesCostCalculator.sizePlaceholder'](),
}

export const SES_RECEIVED_FACE: SesCountFace = {
  id: SES_COUNT_FIELDS.RECEIVED,
  label: () => m['site.tools.sesCostCalculator.received'](),
  placeholder: () => m['site.tools.sesCostCalculator.receivedPlaceholder'](),
}

export const SES_RECEIVED_SIZE_FACE: SesCountFace = {
  id: SES_COUNT_FIELDS.RECEIVED_KILOBYTES,
  label: () => m['site.tools.sesCostCalculator.receivedKilobytes'](),
  placeholder: () => m['site.tools.sesCostCalculator.sizePlaceholder'](),
}

export const SES_ENDPOINTS_FACE: SesCountFace = {
  id: SES_COUNT_FIELDS.OPEN_ENDPOINTS,
  label: () => m['site.tools.sesCostCalculator.openEndpoints'](),
  hint: () => m['site.tools.sesCostCalculator.openEndpointsHint'](),
  placeholder: () => m['site.tools.sesCostCalculator.zeroPlaceholder'](),
}

export const SES_EXTRA_FACES: SesCountFace[] = [
  {
    id: SES_COUNT_FIELDS.STANDARD_ADDRESSES,
    label: () => m['site.tools.sesCostCalculator.standardAddresses'](),
    placeholder: () => m['site.tools.sesCostCalculator.zeroPlaceholder'](),
  },
  {
    id: SES_COUNT_FIELDS.TENANTS,
    label: () => m['site.tools.sesCostCalculator.tenants'](),
    placeholder: () => m['site.tools.sesCostCalculator.zeroPlaceholder'](),
  },
  {
    id: SES_COUNT_FIELDS.VALIDATIONS,
    label: () => m['site.tools.sesCostCalculator.validations'](),
    placeholder: () => m['site.tools.sesCostCalculator.zeroPlaceholder'](),
  },
]

export const SES_MAIL_MANAGER_FACE: SesSwitchFace = {
  id: SES_SWITCH_FIELDS.MAIL_MANAGER,
  label: () => m['site.tools.sesCostCalculator.mailManager'](),
  hint: () => m['site.tools.sesCostCalculator.mailManagerHint'](),
}

export const SES_EXTRA_SWITCHES: SesSwitchFace[] = [
  {
    id: SES_SWITCH_FIELDS.DELIVERABILITY,
    label: () => m['site.tools.sesCostCalculator.deliverability'](),
    hint: () => m['site.tools.sesCostCalculator.deliverabilityHint'](),
  },
  {
    id: SES_SWITCH_FIELDS.MANAGED_ADDRESSES,
    label: () => m['site.tools.sesCostCalculator.managedAddresses'](),
    hint: () => m['site.tools.sesCostCalculator.managedAddressesHint'](),
  },
  {
    id: SES_SWITCH_FIELDS.AUTO_VALIDATION,
    label: () => m['site.tools.sesCostCalculator.autoValidation'](),
    hint: () => m['site.tools.sesCostCalculator.autoValidationHint'](),
  },
  {
    id: SES_SWITCH_FIELDS.GLOBAL_ENDPOINTS,
    label: () => m['site.tools.sesCostCalculator.globalEndpoints'](),
    hint: () => m['site.tools.sesCostCalculator.globalEndpointsHint'](),
  },
  {
    id: SES_SWITCH_FIELDS.GLOBAL_DELIVERABILITY,
    label: () => m['site.tools.sesCostCalculator.globalDeliverability'](),
    hint: () => m['site.tools.sesCostCalculator.globalDeliverabilityHint'](),
  },
]

export const SES_FREE_TIER_FACE: SesSwitchFace = {
  id: SES_SWITCH_FIELDS.FREE_TIER,
  label: () => m['site.tools.sesCostCalculator.freeTier'](),
  hint: () =>
    m['site.tools.sesCostCalculator.freeTierHint']({
      date: dashboardLongDay(AMAZON_SES_PLANS_SINCE),
      count: homepageCount(AMAZON_SES_PRICES.freeCharges),
    }),
}

export const sesPlansHead = (): string[] => [
  m['site.tools.sesCostCalculator.plansHeadVolume'](),
  ...SES_WAY_FACES.map((face) => face.label()),
]

const planOf = (way: SesWay): AmazonSesPlanPrice | null => SES_PLAN_RULES[way].price

const perEmail = (price: number): string =>
  m['site.tools.sesCostCalculator.plansPerThousand']({ price: sendingPrice(price) })

export const sesPlansRows = (): string[][] => {
  const tiers = AMAZON_SES_PLAN_PRICES.ESSENTIALS.tiers
  const volumes = tiers.map((tier, index) => {
    const from = homepageCount(tiers[index - 1]?.upTo ?? 0)
    if (tier.upTo === undefined) return m['site.tools.sesCostCalculator.plansPast']({ count: from })
    const to = homepageCount(tier.upTo)
    return index === 0
      ? m['site.tools.sesCostCalculator.plansFirst']({ count: to })
      : m['site.tools.sesCostCalculator.plansNext']({ from, to })
  })
  return [
    ...volumes.map((volume, index) => [
      volume,
      ...SES_WAY_FACES.map(({ way }) =>
        perEmail(planOf(way)?.tiers[index]?.perThousand ?? AMAZON_SES_PRICES.sent),
      ),
    ]),
    [
      m['site.tools.sesCostCalculator.plansFee'](),
      ...SES_WAY_FACES.map(({ way }) => {
        const fee = planOf(way)?.monthly ?? 0
        return fee > 0 ? sendingPrice(fee) : m['site.tools.sesCostCalculator.plansNone']()
      }),
    ],
  ]
}

export const sesItemsHead = (): string[] => [
  m['site.tools.sesCostCalculator.itemsHeadItem'](),
  m['site.tools.sesCostCalculator.itemsHeadPrice'](),
  m['site.tools.sesCostCalculator.itemsHeadPlan'](),
]

export const sesItemsRows = (): string[][] => {
  const prices = AMAZON_SES_PRICES
  const size = homepageCount(prices.pieceKilobytes)
  const none = m['site.tools.sesCostCalculator.planNone']()
  const upper = m['site.tools.sesCostCalculator.planUpper']()
  return [
    [
      m['site.tools.sesCostCalculator.itemData'](),
      m['site.tools.sesCostCalculator.itemDataPrice']({
        price: sendingPrice(prices.attachmentGigabyte),
      }),
      none,
    ],
    [
      m['site.tools.sesCostCalculator.itemReceived'](),
      m['site.tools.sesCostCalculator.itemReceivedPrice']({ price: sendingPrice(prices.received) }),
      none,
    ],
    [
      m['site.tools.sesCostCalculator.itemMailManager'](),
      m['site.tools.sesCostCalculator.itemMailManagerPrice']({
        price: sendingPrice(prices.mailManagerProcessed),
      }),
      none,
    ],
    [
      m['site.tools.sesCostCalculator.itemPieces'](),
      m['site.tools.sesCostCalculator.itemPiecesPrice']({
        price: sendingPrice(prices.receivedPieces),
        size,
      }),
      none,
    ],
    [
      m['site.tools.sesCostCalculator.itemEndpoint'](),
      m['site.tools.sesCostCalculator.itemEndpointPrice']({
        price: sendingPrice(prices.mailManagerEndpoint),
      }),
      m['site.tools.sesCostCalculator.itemEndpointPlan'](),
    ],
    [
      m['site.tools.sesCostCalculator.itemStandard'](),
      m['site.tools.sesCostCalculator.itemStandardPrice']({
        price: sendingPrice(prices.dedicatedStandard),
        count: homepageCount(prices.ownAddressesLeast),
      }),
      none,
    ],
    [
      m['site.tools.sesCostCalculator.itemManaged'](),
      m['site.tools.sesCostCalculator.itemManagedPrice']({
        fee: sendingPrice(prices.dedicatedManaged),
        price: sendingPrice(prices.dedicatedManagedSent),
        count: firstTier(AMAZON_SES_MANAGED_TIERS),
      }),
      upper,
    ],
    [
      m['site.tools.sesCostCalculator.itemDeliverability'](),
      m['site.tools.sesCostCalculator.itemDeliverabilityPrice']({
        price: sendingPrice(prices.deliverabilityManager),
        count: firstTier(AMAZON_SES_DELIVERABILITY_TIERS),
      }),
      m['site.tools.sesCostCalculator.planAll'](),
    ],
    [
      m['site.tools.sesCostCalculator.itemGlobalDeliverability'](),
      m['site.tools.sesCostCalculator.itemGlobalDeliverabilityPrice']({
        price: sendingPrice(prices.globalDeliverability),
      }),
      upper,
    ],
    [
      m['site.tools.sesCostCalculator.itemGlobalEndpoints'](),
      m['site.tools.sesCostCalculator.itemReceivedPrice']({
        price: sendingPrice(prices.globalEndpoints),
      }),
      m['site.tools.sesCostCalculator.planEnterprise'](),
    ],
    [
      m['site.tools.sesCostCalculator.itemTenants'](),
      m['site.tools.sesCostCalculator.itemTenantsPrice']({
        price: sendingPrice(prices.tenantMonthly),
        each: sendingPrice(prices.tenantSent),
      }),
      m['site.tools.sesCostCalculator.itemTenantsPlan']({
        count: homepageCount(AMAZON_SES_PLAN_INCLUDES.ENTERPRISE_TENANTS),
      }),
    ],
    [
      m['site.tools.sesCostCalculator.itemAutoValidation'](),
      m['site.tools.sesCostCalculator.itemReceivedPrice']({
        price: sendingPrice(prices.validationAutomatic),
      }),
      upper,
    ],
    [
      m['site.tools.sesCostCalculator.itemValidation'](),
      m['site.tools.sesCostCalculator.itemValidationPrice']({
        price: sendingPrice(prices.validation),
      }),
      m['site.tools.sesCostCalculator.itemValidationPlan']({
        pro: homepageCount(AMAZON_SES_PLAN_INCLUDES.PRO_VALIDATIONS),
        enterprise: homepageCount(AMAZON_SES_PLAN_INCLUDES.ENTERPRISE_VALIDATIONS),
      }),
    ],
    [
      m['site.tools.sesCostCalculator.itemArchive'](),
      m['site.tools.sesCostCalculator.itemArchivePrice']({
        price: sendingPrice(prices.archivedGigabyte),
        monthly: sendingPrice(prices.archivedGigabyteMonthly),
      }),
      none,
    ],
  ]
}

export const sesPricesRest = (): string =>
  m['site.tools.sesCostCalculator.pricesRest']({ date: readOn() })

export const sesPricesNote = (): string =>
  m['site.tools.sesCostCalculator.pricesNote']({
    listed: dashboardLongDay(AMAZON_SES_PRICE_LIST_DAY),
  })

export const SES_COST_GROUP_CLASS: string = 'grid gap-4 border-t pt-5 first:border-t-0 first:pt-0'

export const SES_COST_GROUP_TITLE_CLASS: string = 'text-muted-foreground text-[13px] leading-5'

export const SES_COST_TRIO_CLASS: string = 'grid items-end gap-x-4 gap-y-4 sm:grid-cols-3'

export const SES_COST_PAIR_CLASS: string = 'grid items-start gap-x-4 gap-y-4 sm:grid-cols-2'

export const SES_COST_HEADLINE_CLASS: string =
  'bg-background z-10 -mt-2 grid gap-2 pb-4 pt-2 lg:sticky lg:top-14'

export const SES_COST_TOTAL_CLASS: string =
  'text-foreground text-[2.5rem] font-medium leading-none tracking-[-0.04em] tabular-nums'

export const SES_COST_HERE_CELL_CLASS: string =
  'bg-background grid content-start gap-2 px-6 py-7 sm:px-10 lg:py-9'

export const SES_COST_HERE_PRICE_CLASS: string =
  'text-foreground text-[1.5rem] font-medium leading-8 tracking-[-0.03em] tabular-nums'

export const SES_COST_LINE_CLASS: string =
  'grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-0.5 py-2.5 text-sm leading-5'

export const SITE_TOOL_SES_COST_CALCULATOR_COPY: SiteToolCopy = {
  id: SITE_TOOL_IDS.SES_COST_CALCULATOR,
  lead: () => m['site.tools.sesCostCalculator.lead'](),
  rest: () => m['site.tools.sesCostCalculator.rest']({ date: readOn() }),
  stepsLead: () => m['site.tools.sesCostCalculator.stepsLead'](),
  stepsRest: () => m['site.tools.sesCostCalculator.stepsRest'](),
  steps: SES_COST_STEPS,
  questions: () => [
    {
      q: m['site.tools.sesCostCalculator.volumeQ']({ count: homepageCount(SES_ANSWER_VOLUME) }),
      a: m['site.tools.sesCostCalculator.volumeA']({
        none: volumeBill(SES_WAYS.NONE),
        essentials: volumeBill(SES_WAYS.ESSENTIALS),
        pro: volumeBill(SES_WAYS.PRO),
        enterprise: volumeBill(SES_WAYS.ENTERPRISE),
        proFee: sendingPrice(AMAZON_SES_PLAN_PRICES.PRO.monthly),
        enterpriseFee: sendingPrice(AMAZON_SES_PLAN_PRICES.ENTERPRISE.monthly),
      }),
    },
    {
      q: m['site.tools.sesCostCalculator.planQ'](),
      a: m['site.tools.sesCostCalculator.planA']({
        none: sendingPrice(AMAZON_SES_PRICES.sent),
        essentials: firstPrice(AMAZON_SES_PLAN_PRICES.ESSENTIALS),
        manager: sendingPrice(AMAZON_SES_PRICES.deliverabilityManager),
      }),
    },
    {
      q: m['site.tools.sesCostCalculator.freeQ'](),
      a: m['site.tools.sesCostCalculator.freeA']({
        date: dashboardLongDay(AMAZON_SES_PLANS_SINCE),
        count: homepageCount(AMAZON_SES_PRICES.freeCharges),
        amount: sendingPrice(AMAZON_SES_PRICES.credits),
      }),
    },
    {
      q: m['site.tools.sesCostCalculator.receiveQ'](),
      a: m['site.tools.sesCostCalculator.receiveA']({
        price: sendingPrice(AMAZON_SES_PRICES.received),
        pieces: sendingPrice(AMAZON_SES_PRICES.receivedPieces),
        size: homepageCount(AMAZON_SES_PRICES.pieceKilobytes),
        manager: sendingPrice(AMAZON_SES_PRICES.mailManagerProcessed),
        endpoint: sendingPrice(AMAZON_SES_PRICES.mailManagerEndpoint),
      }),
    },
    {
      q: m['site.tools.sesCostCalculator.ec2Q'](),
      a: m['site.tools.sesCostCalculator.ec2A'](),
    },
    {
      q: m['site.tools.sesCostCalculator.exactQ'](),
      a: m['site.tools.sesCostCalculator.exactA']({
        size: homepageCount(AMAZON_SES_PRICES.pieceKilobytes),
      }),
    },
  ],
  more: () => [
    {
      id: 'pricing',
      to: BLOG_LINKS.postSesPricing ?? '',
      title: m['site.tools.sesCostCalculator.morePricingTitle'](),
      lede: m['site.tools.sesCostCalculator.morePricingLine'](),
      icon: CurrencyDollar,
    },
    {
      id: 'sandbox',
      to: BLOG_LINKS.postSesSandbox ?? '',
      title: m['site.tools.sesCostCalculator.moreSandboxTitle'](),
      lede: m['site.tools.sesCostCalculator.moreSandboxLine'](),
      icon: LockKeyOpen,
    },
    {
      id: 'dashboards',
      to: BLOG_LINKS.postSesDashboards ?? '',
      title: m['site.tools.sesCostCalculator.moreDashboardsTitle'](),
      lede: m['site.tools.sesCostCalculator.moreDashboardsLine'](),
      icon: Gauge,
    },
    {
      id: 'provider',
      to: BLOG_LINKS.amazonSes ?? '',
      title: m['site.tools.sesCostCalculator.moreProviderTitle'](),
      lede: m['site.tools.sesCostCalculator.moreProviderLine'](),
      icon: HardDrives,
    },
    {
      id: 'docs',
      to: BLOG_LINKS.amazonSesDocs ?? '',
      title: m['site.tools.sesCostCalculator.moreDocsTitle'](),
      lede: m['site.tools.sesCostCalculator.moreDocsLine'](),
      icon: ListChecks,
    },
    {
      id: 'plans',
      to: BLOG_LINKS.pricing ?? '',
      title: m['site.tools.sesCostCalculator.morePlansTitle'](),
      lede: m['site.tools.sesCostCalculator.morePlansLine'](),
      icon: Receipt,
    },
  ],
}
