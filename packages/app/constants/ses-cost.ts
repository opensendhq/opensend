import {
  AMAZON_SES_DELIVERABILITY_TIERS,
  AMAZON_SES_MANAGED_TIERS,
  AMAZON_SES_PLAN_INCLUDES,
  AMAZON_SES_PLAN_PRICES,
  AMAZON_SES_PRICES,
} from '@/constants/sending-prices'
import type { SendingPriceTier } from '@/types/interfaces/sending-prices'
import type {
  SesAllowance,
  SesCountFields,
  SesLineIds,
  SesPlanRules,
  SesSwitchFields,
  SesWays,
} from '@/types/interfaces/site-tool-ses-cost-calculator'
import type {
  SesCountField,
  SesCounts,
  SesCountTexts,
  SesLineId,
  SesSwitches,
  SesWay,
} from '@/types/types/site-tool-ses-cost-calculator'
import { homepageCount } from '@/lib/homepage-pricing'
import { m } from '@repo/messages/paraglide/messages'

export const SES_WAYS: SesWays = {
  NONE: 'none',
  ESSENTIALS: 'essentials',
  PRO: 'pro',
  ENTERPRISE: 'enterprise',
}

export const SES_WAY_ORDER: SesWay[] = [
  SES_WAYS.NONE,
  SES_WAYS.ESSENTIALS,
  SES_WAYS.PRO,
  SES_WAYS.ENTERPRISE,
]

export const SES_LINE_IDS: SesLineIds = {
  PLAN: 'plan',
  SENT: 'sent',
  DATA: 'data',
  FREE: 'free',
  RECEIVED: 'received',
  PIECES: 'pieces',
  ENDPOINTS: 'endpoints',
  STANDARD: 'standard',
  MANAGED: 'managed',
  DELIVERABILITY: 'deliverability',
  GLOBAL_DELIVERABILITY: 'global-deliverability',
  GLOBAL_ENDPOINTS: 'global-endpoints',
  TENANTS: 'tenants',
  AUTO_VALIDATION: 'auto-validation',
  VALIDATION: 'validation',
}

export const SES_COUNT_FIELDS: SesCountFields = {
  SENT: 'sent',
  SENT_KILOBYTES: 'sentKilobytes',
  RECEIVED: 'received',
  RECEIVED_KILOBYTES: 'receivedKilobytes',
  OPEN_ENDPOINTS: 'openEndpoints',
  STANDARD_ADDRESSES: 'standardAddresses',
  TENANTS: 'tenants',
  VALIDATIONS: 'validations',
}

export const SES_SWITCH_FIELDS: SesSwitchFields = {
  MAIL_MANAGER: 'mailManager',
  MANAGED_ADDRESSES: 'managedAddresses',
  DELIVERABILITY: 'deliverability',
  GLOBAL_DELIVERABILITY: 'globalDeliverability',
  GLOBAL_ENDPOINTS: 'globalEndpoints',
  AUTO_VALIDATION: 'autoValidation',
  FREE_TIER: 'freeTier',
}

export const SES_NO_ALLOWANCE: SesAllowance = { validations: 0, tenants: 0, endpoints: 0 }

export const SES_PLAN_RULES: Record<SesWay, SesPlanRules> = {
  none: { price: null, covers: [], allowance: SES_NO_ALLOWANCE },
  essentials: {
    price: AMAZON_SES_PLAN_PRICES.ESSENTIALS,
    covers: [SES_LINE_IDS.DELIVERABILITY],
    allowance: SES_NO_ALLOWANCE,
  },
  pro: {
    price: AMAZON_SES_PLAN_PRICES.PRO,
    covers: [
      SES_LINE_IDS.DELIVERABILITY,
      SES_LINE_IDS.GLOBAL_DELIVERABILITY,
      SES_LINE_IDS.MANAGED,
      SES_LINE_IDS.AUTO_VALIDATION,
    ],
    allowance: { ...SES_NO_ALLOWANCE, validations: AMAZON_SES_PLAN_INCLUDES.PRO_VALIDATIONS },
  },
  enterprise: {
    price: AMAZON_SES_PLAN_PRICES.ENTERPRISE,
    covers: [
      SES_LINE_IDS.DELIVERABILITY,
      SES_LINE_IDS.GLOBAL_DELIVERABILITY,
      SES_LINE_IDS.MANAGED,
      SES_LINE_IDS.AUTO_VALIDATION,
      SES_LINE_IDS.GLOBAL_ENDPOINTS,
      SES_LINE_IDS.TENANTS,
    ],
    allowance: {
      validations: AMAZON_SES_PLAN_INCLUDES.ENTERPRISE_VALIDATIONS,
      tenants: AMAZON_SES_PLAN_INCLUDES.ENTERPRISE_TENANTS,
      endpoints: AMAZON_SES_PLAN_INCLUDES.ENTERPRISE_ENDPOINTS,
    },
  },
}

export const SES_LOOSE_TIERS: SendingPriceTier[] = [{ perThousand: AMAZON_SES_PRICES.sent }]

export const SES_RECEIPT_TIERS: SendingPriceTier[] = [{ perThousand: AMAZON_SES_PRICES.received }]

export const SES_MAIL_MANAGER_TIERS: SendingPriceTier[] = [
  { perThousand: AMAZON_SES_PRICES.mailManagerProcessed },
]

export const SES_DELIVERABILITY_TIERS: SendingPriceTier[] = AMAZON_SES_DELIVERABILITY_TIERS

export const SES_MANAGED_TIERS: SendingPriceTier[] = AMAZON_SES_MANAGED_TIERS

export const SES_KILOBYTES_PER_GIGABYTE: number = 1_000_000

export const SES_CENTS_DECIMALS: number = 4

export const SES_MANAGED_LISTED_TO: number = 100_000_000

export const SES_CENTS: number = 100

export const SES_COUNT_TEXT: RegExp = /^(\d{1,15}(?:[.,]\d{1,6})?)([km]?)$/i

export const SES_COUNT_SPACERS: RegExp = /[\s'’_]/g

export const SES_COUNT_GROUPS: RegExp = /^\d{1,3}(?:(?:,\d{3})+|(?:\.\d{3})+)$/

export const SES_COUNT_COMMA_GROUPS: RegExp = /^\d{1,3}(?:,\d{3})+$/

export const SES_COUNT_MARKS: RegExp = /[.,]/g

export const SES_DECIMAL_COMMA: string = ','

export const SES_DECIMAL_POINT: string = '.'

export const SES_COUNT_SCALES: Record<string, number> = { '': 1, k: 1_000, m: 1_000_000 }

export const SES_COUNT_TEXT_LIMIT: number = 24

export const SES_COUNT_MOST: Record<SesCountField, number> = {
  sent: 10_000_000_000,
  sentKilobytes: 40_000,
  received: 10_000_000_000,
  receivedKilobytes: 40_000,
  openEndpoints: 1_000,
  standardAddresses: 10_000,
  tenants: 1_000_000,
  validations: 1_000_000_000,
}

export const SES_COUNT_FRACTIONS: SesCountField[] = [
  SES_COUNT_FIELDS.SENT_KILOBYTES,
  SES_COUNT_FIELDS.RECEIVED_KILOBYTES,
]

export const SES_NO_COUNTS: SesCounts = {
  sent: 0,
  sentKilobytes: 0,
  received: 0,
  receivedKilobytes: 0,
  openEndpoints: 0,
  standardAddresses: 0,
  tenants: 0,
  validations: 0,
}

export const SES_NO_SWITCHES: SesSwitches = {
  mailManager: false,
  managedAddresses: false,
  deliverability: false,
  globalDeliverability: false,
  globalEndpoints: false,
  autoValidation: false,
  freeTier: false,
}

export const SES_START_TEXTS: SesCountTexts = {
  sent: '100,000',
  sentKilobytes: '32',
  received: '0',
  receivedKilobytes: '32',
  openEndpoints: '1',
  standardAddresses: '0',
  tenants: '0',
  validations: '0',
}

export const SES_VOLUMES: number[] = [
  1_000, 5_000, 10_000, 25_000, 50_000, 100_000, 250_000, 500_000, 1_000_000, 2_000_000, 5_000_000,
  10_000_000, 25_000_000, 50_000_000, 100_000_000,
]

export const SES_PART_JOIN: string = ' + '

export const SES_GIGABYTES_FORMAT: Intl.NumberFormatOptions = { maximumFractionDigits: 3 }

export const SES_LINE_TITLES: Record<SesLineId, () => string> = {
  plan: () => m['site.tools.sesCostCalculator.linePlan'](),
  sent: () => m['site.tools.sesCostCalculator.lineSent'](),
  data: () => m['site.tools.sesCostCalculator.lineData'](),
  free: () => m['site.tools.sesCostCalculator.lineFree'](),
  received: () => m['site.tools.sesCostCalculator.lineReceived'](),
  pieces: () =>
    m['site.tools.sesCostCalculator.linePieces']({
      size: homepageCount(AMAZON_SES_PRICES.pieceKilobytes),
    }),
  endpoints: () => m['site.tools.sesCostCalculator.lineEndpoints'](),
  standard: () => m['site.tools.sesCostCalculator.lineStandard'](),
  managed: () => m['site.tools.sesCostCalculator.lineManaged'](),
  deliverability: () => m['site.tools.sesCostCalculator.lineDeliverability'](),
  'global-deliverability': () => m['site.tools.sesCostCalculator.lineGlobalDeliverability'](),
  'global-endpoints': () => m['site.tools.sesCostCalculator.lineGlobalEndpoints'](),
  tenants: () => m['site.tools.sesCostCalculator.lineTenants'](),
  'auto-validation': () => m['site.tools.sesCostCalculator.lineAutoValidation'](),
  validation: () => m['site.tools.sesCostCalculator.lineValidation'](),
}
